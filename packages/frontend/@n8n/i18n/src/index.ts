/* eslint-disable @typescript-eslint/no-this-alias */
import type { INodeProperties, INodePropertyCollection, INodePropertyOptions } from 'n8n-workflow';
import { ref } from 'vue';
import { createI18n } from 'vue-i18n';

import englishBaseText from './locales/en.json';
import chineseBaseText from './locales/zh-CN.json';
import type { BaseTextKey, LocaleMessages, INodeTranslationHeaders } from './types';
import {
	deriveMiddleKey,
	isNestedInCollectionLike,
	normalize,
	insertOptionsAndValues,
} from './utils';

export type * from './types';

export const i18nInstance = createI18n({
	legacy: false,
	locale: 'en', // 默认语言
	fallbackLocale: 'en',
	messages: {
		en: englishBaseText,
		'zh-CN': chineseBaseText
	},
	warnHtmlMessage: false,
});

// Reactive version to signal i18n message updates to Vue computations
export const i18nVersion = ref(0);

type BaseTextOptions = {
	adjustToNumber?: number;
	addParentheses?: boolean;
	includeDefaultValue?: boolean;
};

/**
 * Returns the translated version of the provided key. If no
 * translation exists, the key is returned.
 */
export type TranslateFn = (key: BaseTextKey, options?: BaseTextOptions) => string;

export default class BaseText {
	private static cachedBaseText: Partial<Record<string, string>> = {};

	/**
	 * Clear cached baseText results. Useful when locale messages are updated at runtime (e.g. HMR) or locale changes.
	 */
	static clearCache(): void {
		BaseText.cachedBaseText = {};
	}

	get translate(): TranslateFn {
		const translate = i18nInstance.global.t.bind(i18nInstance.global);

		return (key: BaseTextKey, options?: BaseTextOptions) => {
			if (options?.addParentheses) {
				return translate(key, options) + ` (${key})`;
			}

			if (options?.adjustToNumber !== undefined) {
				const translated = translate(key, options);
				const pluralized = i18nInstance.global.tc(key, options.adjustToNumber, options);

				if (translated !== pluralized) {
					return pluralized;
				}

				const translatedWithoutNumbers = translated.replace(/\d+/g, '').trim();

				if (translatedWithoutNumbers.length > 0) {
					return options.adjustToNumber + ' ' + translatedWithoutNumbers;
				}

				return options.adjustToNumber.toString();
			}

			return translate(key, options);
		};
	}

	/**
	 * Get display name for node type, localized if possible
	 */
	localizeNodeName(language: string, nodeName: string, type: string) {
		if (language === 'en') return nodeName;

		const nodeTypeName = this.shortNodeType(type);

		return this.headerText({
			key: `headers.${nodeTypeName}.displayName`,
			fallback: nodeName,
		});
	}

	autocompleteUIValues: Record<string, string | undefined> = {
		dataType: undefined,
		displayName: undefined,
		id: undefined,
		name: undefined,
		resource: undefined,
		type: undefined,
		value: undefined,
	};

	nodeDescriptions: Record<string, string> = {};

	get text(key: BaseTextKey, options?: BaseTextOptions): string {
		const cachedKey = `${i18nInstance.global.locale.value}:${key}`;
		if (BaseText.cachedBaseText[cachedKey] !== undefined) {
			return BaseText.cachedBaseText[cachedKey];
		}

		const translation = this.translate(key, options);
		BaseText.cachedBaseText[cachedKey] = translation;

		return translation;
	}

	get extensions() {
		return i18nInstance.global.locale.value;
	}

	get pluralRules() {
		return i18nInstance.global.locale.value;
	}

	shortNodeType(nodeType: string): string {
		return nodeType.replace(/^n8n-nodes-/, '').replace(/@.*/, '').toLowerCase();
	}

	shortNodeDisplayName(displayName: string): string {
		// This needs to be same as in node-type-factory.ts
		return displayName
			.replace(/^n8n-nodes-/, '')
			.replace(/^.+/, '')
			.toLowerCase()
			.replace(/[-_]/g, ' ');
	}

	/**
	 * Return the base text from i18n with placeholders replaced.
	 * Either call as `baseText(key, placeholders)` or `baseText({key, placeholders})`
	 */
	getInputDataDisplay(
		key: BaseTextKey,
		options?: { placeholders?: Record<string, string> } & BaseTextOptions,
	): string {
		if ('key' in options) {
			return this.text(options.key, options);
		}

		let text = this.text(key, options);

		const { placeholders } = options;

		if (placeholders) {
			Object.entries(placeholders).forEach(([placeholder, value]) => {
				text = text.replace(`{{${placeholder}}}`, value);
			});
		}

		return text;
	}

	/**
	 * Replace placeholders in localized text, for example:
	 *
	 *   baseText.replacePlaceholders('Hello {{name}}!', { name: 'John' })
	 *
	 * returns "Hello John!"
	 */
	replacePlaceholders(
		template: string,
		placeholders: Record<string, string | number | undefined>,
	): string {
		if (placeholders === undefined) {
			return template;
		}

		Object.entries(placeholders).forEach(([placeholder, value]) => {
			if (value !== undefined) {
				const re = new RegExp(`{{${placeholder}}}`, 'g');
				template = template.replace(re, value.toString());
			}
		});

		return template;
	}

	/**
	 * Return the node type description or, if no description exists, its display name
	 */
	nodeDescription(nodeType: string, fallback?: string): string {
		if (this.nodeDescriptions[nodeType]) {
			return this.nodeDescriptions[nodeType];
		}

		const key = `headers.${this.shortNodeType(nodeType)}.description`;

		const description = this.text(key, { defaultValue: fallback });

		this.nodeDescriptions[nodeType] = description;

		return description;
	}

	/**
	 * Return the node type display name or, if no display name exists, its type
	 */
	nodeDisplayName(nodeType: string, fallback?: string): string {
		const key = `headers.${this.shortNodeType(nodeType)}.displayName`;

		const displayName = this.text(key, { defaultValue: fallback });

		return displayName;
	}

	/**
	 * Return the node type display name. Return fallback if it's not defined.
	 */
	nodeDisplayTypeName(nodeType: string, fallback: string): string {
		const key = `headers.${this.shortNodeType(nodeType)}.displayName`;

		const displayName = this.text(key, { defaultValue: fallback });

		return displayName;
	}

	/**
	 * Return the parameter display name or the key with dot separated words, for example
	 *
	 *   - inputKey = "myCustomField"
	 *   - returns "My custom field"
	 *
	 *   - inputKey = "connection.oauthToken"
	 *   - returns "OAuth token"
	 */
	getParameterLabel(fieldName: string): string {
		const dotSeperatedWords = fieldName.split('.').pop();

		if (!dotSeperatedWords) {
			return '';
		}

		const words = dotSeperatedWords.split(/(?=[A-Z])/).map((word) => {
			const acronymWord = word.match(/^[A-Z]+$/);
			if (acronymWord) {
				return word;
			}
			return word.charAt(0).toUpperCase() + word.slice(1);
		});

		return words.join(' ');
	}

	headerText(key: BaseTextKey, options?: BaseTextOptions): string {
		const translation = this.text(key, options);
		const capitalizedFirstLetter = translation.charAt(0).toLocaleUpperCase(i18nInstance.global.locale.value) + translation.slice(1);

		if (options?.includeDefaultValue) {
			return `${capitalizedFirstLetter} (${key})`;
		}

		return capitalizedFirstLetter;
	}

	// UI nodes can be of the following shape:
	// 1. Simple string or string array: ['My Option 1', 'My Option 2']
	// 2. Object: { name: 'myOption', value: 'My Option 1', description: 'My Option 1 description' }
	// 3. Nested object: { name: 'myOption', value: { paramA: 'valueA' }, description: 'My Option 1 description' }
	// Method to extract the translation keys from options, for use in autocomplete
	ui(
		node: INodeProperties | INodePropertyCollection,
		values?: Record<string, unknown>,
	): INodeProperties {
		if (values !== undefined) {
			node = insertOptionsAndValues(node, values);
		}

		const autocompleteUiValues = Object.keys(this.autocompleteUIValues);

		const localizeOptions = (options: INodePropertyOptions[]) => {
			return options.map((option) => {
				const localizedOption = { ...option };

				// @ts-ignore
				if (option.name) {
					// @ts-ignore
					localizedOption.name = this.getParameterLabel(option.name);
				}

				// @ts-ignore
				if (option.description) {
					// @ts-ignore
					localizedOption.description = this.text(option.description);
				}

				// @ts-ignore
				if (option.placeholder) {
					// @ts-ignore
					localizedOption.placeholder = this.text(option.placeholder);
				}

				// @ts-ignore
				if (option.hint) {
					// @ts-ignore
					localizedOption.hint = this.text(option.hint);
				}

				// @ts-ignore
				if (option.missingData) {
					// @ts-ignore
					localizedOption.missingData = this.text(option.missingData);
				}

				if (option.options) {
					// @ts-ignore
					localizedOption.options = localizeOptions(option.options);
				}

				return localizedOption;
			});
		};

		// @ts-ignore
		if (node.options) {
			// @ts-ignore
			node.options = localizeOptions(node.options);
		}

		// @ts-ignore
		if (node.typeOptions?.options) {
			// @ts-ignore
			node.typeOptions.options = localizeOptions(node.typeOptions.options);
		}

		if (node.type === 'fixedCollection' && node.typeOptions?.multipleValues === true) {
			const collectionValues = node.options as Record<string, INodeProperties>[];

			collectionValues.forEach((collectionValue) => {
				if (Array.isArray(collectionValue)) {
					localizeOptions(collectionValue);
				}
			});
		}

		const localize = (property: INodeProperties | INodePropertyCollection): INodeProperties | INodePropertyCollection => {
			const localizedProperty = { ...property };

			if (Array.isArray(localizedProperty)) {
				return localizedProperty;
			}

			// @ts-ignore
			if (localizedProperty.displayName) {
				// @ts-ignore
				localizedProperty.displayName = this.text(localizedProperty.displayName);
			}

			// @ts-ignore
			if (localizedProperty.description) {
				// @ts-ignore
				localizedProperty.description = this.text(localizedProperty.description);
			}

			// @ts-ignore
			if (localizedProperty.placeholder) {
				// @ts-ignore
				localizedProperty.placeholder = this.text(localizedProperty.placeholder);
			}

			// @ts-ignore
			if (localizedProperty.hint) {
				// @ts-ignore
				localizedProperty.hint = this.text(localizedProperty.hint);
			}

			// @ts-ignore
			if (localizedProperty.name && !autocompleteUiValues.includes(localizedProperty.name)) {
				// @ts-ignore
				localizedProperty.name = this.getParameterLabel(localizedProperty.name);
			}

			// @ts-ignore
			if (localizedProperty.missingData) {
				// @ts-ignore
				localizedProperty.missingData = this.text(localizedProperty.missingData);
			}

			// @ts-ignore
			if (localizedProperty.default) {
				// @ts-ignore
				localizedProperty.default = this.getParameterLabel(localizedProperty.default);
			}

			if (Array.isArray(localizedProperty.typeOptions?.options)) {
				// @ts-ignore
				localizedProperty.typeOptions.options = localizeOptions(localizedProperty.typeOptions.options);
			}

			// @ts-ignore
			if (localizedProperty.default) {
				// @ts-ignore
				localizedProperty.default = this.getParameterLabel(localizedProperty.default);
			}

			if (localizedProperty.type === 'collection') {
				const collection = localizedProperty as INodePropertyCollection;

				if (Array.isArray(collection.options)) {
					localizedProperty.options = localizeOptions(collection.options);
				}

				if (Array.isArray(collection.typeOptions?.options)) {
					// @ts-ignore
					collection.typeOptions.options = localizeOptions(collection.typeOptions.options);
				}

				// @ts-ignore
				if (collection.default) {
					// @ts-ignore
					collection.default = this.getParameterLabel(collection.default);
				}

				if (collection.typeOptions?.multipleValues === true) {
					const collectionValues = collection.options as Record<string, INodeProperties>[];

					collectionValues.forEach((collectionValue) => {
						if (Array.isArray(collectionValue)) {
							localizeOptions(collectionValue);
						}
					});
				}
			}

			if (Array.isArray(localizedProperty.options)) {
				// @ts-ignore
				localizedProperty.options = localizeOptions(localizedProperty.options);
			}

			if (isNestedInCollectionLike(localizedProperty)) {
				const {
					properties = [localizedProperty],
					pluralParentDisplayName,
				} = normalize({ type: 'fixedCollection', typeOptions: { multipleValues: false } }, {
					properties: [localizedProperty],
				} as INodePropertyCollection);

				localizedProperty.displayName = this.headerText(
					`headers.${pluralParentDisplayName}.displayName`,
					{
						defaultValue: localizedProperty.displayName,
					},
				);
			}

			return localizedProperty;
		};

		return localize(node);
	}
}

export const baseText = new BaseText();

/**
 * Load additional language messages
 */
export function loadLanguage(locale: string, messages: LocaleMessages) {
	i18nInstance.global.setLocaleMessage(locale, messages);
}

/**
 * Change active language
 */
export function setLanguage(locale: string) {
	i18nInstance.global.locale.value = locale as 'en' | 'zh-CN';
	document.querySelector('html')!.setAttribute('lang', locale);

	// Invalidate cached baseText results on locale change
	baseText.clearCache();

	return locale;
}

/**
 * Get current language
 */
export function getLanguage() {
	return i18nInstance.global.locale.value;
}

/**
 * Check if language is supported
 */
export function isLanguageSupported(locale: string): locale is 'en' | 'zh-CN' {
	return ['en', 'zh-CN'].includes(locale);
}

// Export for backwards compatibility
export const { add, merge, all, get, subscribe, on } = i18nInstance.global;