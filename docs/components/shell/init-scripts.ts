// Pre-paint scripts for the docs chrome, run by app/layout.tsx as the first thing in <body>.
// A plain module (no "use client"): the root layout is a server component, and exports of a
// client module reach it as client references, not strings.

/** localStorage key of the theme choice ("light" | "dark"; absent = follow the system). */
export const THEME_KEY = "rssb-docs-theme";
/** localStorage key of the sidebar's open/closed map ({ [groupId]: boolean }; absent = open). */
export const NAV_STORAGE_KEY = "rssb-docs-nav-open";
/** The style navInitScript adds; SidebarNav removes it once it renders the stored map. */
export const NAV_INIT_STYLE_ID = "rssb-docs-nav-init";

/** Sets data-theme on <html> from the stored choice, so it never flashes. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;

/**
 * The page is served with every sidebar group open and React applies the stored map only after
 * hydration; so that closed groups do not paint open and then snap shut, this adds a style that
 * already collapses them (body and chevron), except the group holding the current page, which
 * opens on arrival. The markup React hydrates never differs from the server's. A pattern screen
 * (app/screens) has no docs sidebar to remove the style again, so the script does nothing there.
 */
export const navInitScript = `(function(){try{if(location.pathname.indexOf("/screens/")===0)return;var m=JSON.parse(localStorage.getItem("${NAV_STORAGE_KEY}")||"{}"),c="";for(var k in m){if(m[k]!==false)continue;var g="[data-nav-group="+JSON.stringify(k)+"]:not(:has([aria-current=page]))";c+=g+">.accordion-body{grid-template-rows:0fr}"+g+">button>svg{transform:rotate(-180deg)}"}if(c){var s=document.createElement("style");s.id="${NAV_INIT_STYLE_ID}";s.textContent=c;document.head.appendChild(s)}}catch(e){}})();`;
