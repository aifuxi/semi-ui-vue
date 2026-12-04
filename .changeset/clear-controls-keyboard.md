---
'@aifuxi/semi-ui-vue': patch
'@aifuxi/semi-theme-default': patch
---

修复 Input、TextArea、InputNumber、AutoComplete、TagInput、Select、TreeSelect、Cascader、DatePicker 和 TimePicker 的键盘清空交互。Tab 可聚焦清空按钮，Enter 和空格复用鼠标的清空逻辑，并在清空后恢复焦点。Upload 的清空列表和移除图片操作也支持键盘。
