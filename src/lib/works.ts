import { getCollection } from 'astro:content';
import type { Locale } from './i18n';

export async function getWorksNewestFirst() {
  return (await getCollection('works')).sort(
    (a, b) => (b.data.date ?? '').localeCompare(a.data.date ?? '')
      || a.data.order - b.data.order
      || a.id.localeCompare(b.id),
  );
}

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
