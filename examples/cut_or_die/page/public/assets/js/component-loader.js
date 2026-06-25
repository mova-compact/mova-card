(async function () {
  const mounts = Array.from(document.querySelectorAll("[data-component-src]"));

  if (mounts.length === 0) {
    return;
  }

  const loaderScript = document.currentScript || document.querySelector('script[src*="component-loader.js"]');
  const loaderUrl = loaderScript
    ? new URL(loaderScript.src, window.location.href)
    : new URL("assets/js/component-loader.js", window.location.href);

  const loadGlobalScript = () => {
    if (document.querySelector('script[data-global-script="true"]')) {
      return;
    }

    const script = document.createElement("script");
    const globalScriptUrl = new URL("global.js", loaderUrl);
    script.src = globalScriptUrl.href;
    script.defer = true;
    script.dataset.globalScript = "true";
    document.body.appendChild(script);
  };

  const injectMarkup = (mount, markup) => {
    const template = document.createElement("template");
    template.innerHTML = markup;
    mount.replaceChildren(template.content.cloneNode(true));
  };

  try {
    await Promise.all(
      mounts.map(async (mount) => {
        const src = mount.getAttribute("data-component-src");

        if (!src) {
          return;
        }

        const response = await fetch(new URL(src, window.location.href), {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error(`Failed to load component: ${src}`);
        }

        injectMarkup(mount, await response.text());
      })
    );
  } catch (error) {
    console.error("[MOVA] Component loader failed:", error instanceof Error ? error.message : String(error));
  } finally {
    loadGlobalScript();
  }
})();
