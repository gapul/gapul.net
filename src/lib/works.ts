import { getCollection } from 'astro:content';
import type { Locale } from './i18n';

export function workPath(locale: Locale, id?: string): string {
  const listPath = locale === 'en' ? '/en/works/' : '/works/';
  return id ? `${listPath}${id}/` : listPath;
}

export async function getWorkStaticPaths() {
  return (await getCollection('works')).map((work) => ({
    params: { id: work.id },
    props: { work },
  }));
}
