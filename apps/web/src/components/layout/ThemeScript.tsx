import type { ThemeConfig } from '~/lib/content/types'

/**
 * 构建期内联到 <head>：
 * 1. 在首帧前决定 data-theme，避免深色模式闪白。
 * 2. 把 theme.json 里的强调色覆盖成比 @theme 更高优先级的规则。
 */
export const ThemeScript = ({ theme }: { theme: ThemeConfig }) => {
  const accent = theme.accent?.trim()

  return (
    <>
      {accent ? (
        <style>{`html:root,html:root[data-theme='dark']{--color-accent:${accent}}`}</style>
      ) : null}
      <script
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: `(function(){try{var s=localStorage.getItem('yohaku-theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s||(m?'dark':'light');document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}})();`,
        }}
        id="yohaku-theme-init"
      />
    </>
  )
}
