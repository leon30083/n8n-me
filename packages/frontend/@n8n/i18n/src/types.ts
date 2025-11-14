import type { MessageFunction, TranslateResult } from '@intlify/core-base';

export interface LocaleMessages {
	[key: string]: string | LocaleMessages | MessageFunction;
}

export interface BaseTextKey extends string {}

export interface INodeTranslationHeaders {
	description: string;
	displayName: string;
	documentationUrl?: string;
	group: string[]; // groups the node appears in in node menu
	name: string;
	nameDefault: string;
	version: number;
}

export interface INodeTranslation {
	[displayName: string]: {
		displayName: string;
		description: string;
		group: string[];
		[name: string]: string;
	};
}

export type SupportedLocale = 'en' | 'zh-CN';

export type LocaleData = Record<SupportedLocale, LocaleMessages>;
