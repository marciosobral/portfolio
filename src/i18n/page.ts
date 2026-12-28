import { getCatalog } from './messages';
import { parsePath } from './paths';

// The locale comes only from the URL, so components read it here instead of taking it as a prop.
export function getPage(url: URL) {
  // The build names the file (/br.html) where the dev server has the address (/br).
  const pathname = url.pathname.replace(/(index)?\.html$/, '');
  const { locale, page } = parsePath(pathname || '/');
  return { locale, page, messages: getCatalog(locale) };
}
