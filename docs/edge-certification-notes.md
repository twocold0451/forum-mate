# ForumMate Edge 审核备注

以下内容可直接粘贴到 Partner Center 的 `Notes for certification`。

---

This extension is a forum browsing helper for supported websites only.

Supported sites in the current submission:

- `*.2libra.com`
- `*.middlefun.com`
- `*.v2ex.com`
- `linux.do`
- `*.linux.do`
- `devs.you`
- `*.devs.you`

No account or login is required. All features can be tested without credentials or additional info.

Main features to verify:

1. Open any supported site homepage or topic list page.
2. Click a supported post/topic title to open the preview modal.
3. On devs.you (`https://devs.you/home`), click a post title to verify quick preview, and scroll down to verify the back-to-top button appears on the right side of the post list.
4. Open the extension popup to view and edit per-site settings (the version is shown in the settings header).
5. On V2EX, enable the “屏蔽指定频道帖子” switch in settings, then test channel filtering and title keyword filtering. In the preview, verify top navigation, footer, and right sidebar are hidden.
6. Scroll the page to verify the back-to-top button on supported sites.

Additional notes:

- No external backend service is required.
- User settings are stored locally in `chrome.storage.local`.
- The extension does not upload browsing content to the developer.
- The `activeTab` permission is used only to detect the current tab hostname in the popup and show the relevant site settings.
- `all_frames: true` is used only for cleaning the V2EX preview iframe; other supported sites exit early inside iframes.

Support page:

- <https://github.com/twocold0451/forum-mate/issues>

Privacy policy:

- <https://github.com/twocold0451/forum-mate/blob/main/docs/privacy-policy.md>
