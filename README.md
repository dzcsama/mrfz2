# 黑流树海 · v0.10.1

下载 [黑流树海.html](./黑流树海.html)，用浏览器打开即可离线游玩。左上角可切换重岳与艾雅法拉。首页提供敌方图鉴、攻击动作和首领演练。

- 用 WASD、方向键或触屏拖动移动，干员自动攻击并释放技能。
- 在围攻中选择收藏品。坚持 60 秒后，依次挑战卡德霍、猎犬群和三具痛楚化身。
- 空格或 Esc 暂停，M 静音，+ 和 - 调整音量。
- 「攻击动作」可逐帧查看技能动作、伤害倍率、触发条件和觉醒效果。

## 音频状态

重岳（赵岭）与艾雅法拉（降温）各内置 7 条默认服装普通话录音，覆盖出战、三个技能、首领登场、胜利与失败。作战语音默认开启，可在「攻击动作」页试听技能语音、调节音量或关闭语音。重岳已导入的自定义录音优先播放，点击「还原」可恢复普通话录音。

## 构建

从仓库根目录运行以下命令。需要 Python 3、Pillow 和 Noto Sans CJK 字体。构建脚本使用 Linux 字体路径 `/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc`。

```sh
cd game
python3 build.py
```

游戏逻辑与界面位于 `main.html`，术师、首领和音频分别由 `caster.js`、`boss.js` 和 `audio.js` 实现。像素素材由 `build.py`、`attacks.py`、`eyja.py` 和 `hound.py` 生成。

仓库已包含音频数据。在 game 目录运行 `python3 fire_sounds.py` 可单独重生成艾雅法拉的施法、命中和燃烧音效，随后运行 `python3 build.py` 打包。仅在更换音源时，需要额外安装 FFmpeg、NumPy 和 SciPy，在 game 目录依次运行 `python3 sounds.py`、`python3 voices.py` 和 `python3 build.py`。

## 开发记录

- v0.1–0.5 完成生存作战、俯视角像素场景、敌人、收藏品、文字反馈和角色移动。
- v0.6–0.8 加入分招动作、觉醒表现、战斗音效和语音控制。
- v0.9 加入三阶段首领战、首领演练和新版卡德霍模型。
- v0.10 加入艾雅法拉、角色切换和双角色技能说明。

[历史版本](archive/releases/) · [截图、视频与音效试听](archive/previews/) · [旧版合成音频存档](archive/legacy-audio/)
