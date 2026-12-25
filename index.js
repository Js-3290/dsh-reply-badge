/**
 * Host half of dsh-reply-badge.
 *
 * It is intentionally empty: the plugin is a pure client bundle. It declares
 * no tools, no prompt sections, no session events and no Host service, so it
 * costs no model tokens and adds nothing to the session log. The browser half
 * owns notifications, navigation and the icon badge, and keeps its small
 * preference set in the desktop renderer's persistent cookie store.
 */

/** No Host-side behavior. */
export function apply() {}
