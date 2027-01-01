import { createPagesHandler, transformShareDocument } from './pages-router.mjs';
import { withRequestBodyLimits } from './request-body-limit.mjs';
import { handlePagesDynamic, type PagesDynamicEnv } from './pages-dynamic';
import { handlePagesOg } from './pages-og';
import { resolveSalaryRedirect } from '../src/lib/salaryRedirect';
import { getPagesShareModel, renderShareIslandHtml } from '../src/lib/pagesShare';

// The verified packager injects this value; no deployment/environment data is read.
declare const __MSY_PAGES_MANIFEST__: Record<string, unknown>;
const isPage = (path: string) => Object.hasOwn(Object(__MSY_PAGES_MANIFEST__.routes), path);
const handler = createPagesHandler(__MSY_PAGES_MANIFEST__, {
  dynamic: (request: Request, env: PagesDynamicEnv) => handlePagesDynamic(request, env, isPage),
  salaryRedirect: resolveSalaryRedirect,
  og: handlePagesOg,
  share: (request: Request, response: Response) => transformShareDocument(request, response, {
    getModel: getPagesShareModel, renderIsland: renderShareIslandHtml,
  }),
});
export default withRequestBodyLimits(handler);
