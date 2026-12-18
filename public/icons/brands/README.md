# 客户端真实品牌图标

所有图形来自对应项目或 Lobe Icons，不使用通用代码占位图。品牌标识归各自权利人所有。

## 官方项目资源

- `chatbox.svg`：[固定版本来源](https://raw.githubusercontent.com/chatboxai/chatbox/0ac6385ae1ff5bf778777826da3c5edcd55b61b8/assets/icon.svg)。
- `chatbot-ui.svg`：[固定版本来源](https://raw.githubusercontent.com/mckaywrigley/chatbot-ui/81328b61d2a4ab597a7a057be70e785cf756d9f8/components/icons/chatbotui-svg.tsx)。
- `nextchat.svg`：[固定版本来源](https://raw.githubusercontent.com/ChatGPTNextWeb/NextChat/defdcdb55d850cd12c4c657eb83729fd66e215c0/docs/images/icon.svg)。
- `tavernai.svg`：[固定版本来源](https://raw.githubusercontent.com/TavernAI/TavernAI/c17cb25f9f454aac1d899f0cf806ef8943b705cb/assets/tavernai-logo.svg)。
- `reasonix.svg`：[固定版本来源](https://raw.githubusercontent.com/esengine/DeepSeek-Reasonix/b6f50be5f941477e795c37cc5cb86e3f44335b83/desktop/electron/assets/icon.svg)。
- `cc-switch.png`：[固定版本来源](https://raw.githubusercontent.com/farion1231/cc-switch/1ee2fdc3a791f1e73476c631c7ab7ce8fac0638f/src/assets/icons/app-icon.png)。
- `nativetavern.png`：[固定版本来源](https://raw.githubusercontent.com/miaoxworld/NativeTavern/6dbd1ee042e994966db85693594ab61e4f4ec441/icon.png)。

Chatbot UI 从官方 React SVG 组件转为静态 light 版本，保持全部路径不变，仅展开尺寸、浅色主题属性并转换 SVG 属性名。其他项目资源原样保存；NativeTavern 与 CC Switch 使用官方 PNG，不伪装为 SVG。

`lobechat.svg`、`sillytavern.svg`、`windsurf.svg` 分别选自 `@lobehub/icons-static-svg@1.95.1` 的 `lobehub-color.svg`、`sillytavern-color.svg`、`windsurf.svg`。
来源包：https://registry.npmjs.org/@lobehub/icons-static-svg/-/icons-static-svg-1.95.1.tgz

## 显示与许可

保留原始颜色和渐变，图片加浅色底板使黑色细节在深色主题下可见；没有彩色版的 Windsurf 使用原始单色遮罩。

许可证副本在 `licenses/`：Chatbox、NativeTavern 为 GPL-3.0；Chatbot UI、NextChat、Reasonix、CC Switch 和 Lobe Icons 为 MIT。TavernAI 所选提交未提供可获取的 LICENSE 文件，此处仅记录原始资源来源，不将其声明为 MIT。
