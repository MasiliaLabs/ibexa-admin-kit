// Test-only resolver: lets relative imports written the webpack/TypeScript way load .ts files in Node (without the extension, or as a folder
// that has an index.ts).
export async function resolve(specifier, context, nextResolve) {
    try {
        return await nextResolve(specifier, context);
    } catch (error) {
        const hasExtension = /\.[cm]?[jt]sx?$/.test(specifier);
        if (['ERR_MODULE_NOT_FOUND', 'ERR_UNSUPPORTED_DIR_IMPORT'].includes(error?.code) && specifier.startsWith('.') && !hasExtension) {
            try {
                return await nextResolve(`${specifier}.ts`, context);
            } catch {
                return nextResolve(`${specifier.replace(/\/$/, '')}/index.ts`, context);
            }
        }
        throw error;
    }
}
