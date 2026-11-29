/** Root page and 404 page: send the visitor to /{remembered language}/ (else Arabic, never Accept-Language), keeping the query string and hash. Without JavaScript (and for crawlers) the root shows both links. */
import { readLang, redirectTarget } from './lang-pref';

const to = redirectTarget(location, readLang());
if (to) location.replace(to);
