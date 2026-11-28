// Safe command executor — runtime errors silently log + selfRepair trigger kare
import { handlePluginError } from './selfRepair.js';
import commandHandler from './commandHandler.js';
import { printLog } from './print.js';

export const safeExecute = async (fn, context) => {
    try {
        return await fn();
    } catch (err) {
        printLog('error', `Plugin Error: ${err.message}`);
        // Try to auto-repair the plugin
        if (context?.pluginFile) {
            try {
                await handlePluginError(context.pluginFile, err, commandHandler);
            } catch {}
        }
        // No message to user — silent fail only
    }
};
