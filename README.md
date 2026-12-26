# 永兴校园 · 同一世界

永兴一中老本部、树德中学和一间可进出的教室。7 位同学、两队 22 名原创球员和 12 名校园路人共用一个场景。

**[下载广播站试玩包](https://github.com/bitlizhaoheng-spec/yongxing-campus/releases/download/v0.2.0/yongxing-play.zip)**　·　[下载含广播站的三维模型](https://github.com/bitlizhaoheng-spec/yongxing-campus/releases/download/v0.2.0/yongxing-model.zip)　·　[操作说明](PLAY.txt)　·　[版本记录](https://github.com/bitlizhaoheng-spec/yongxing-campus/releases)

解压试玩包，用电脑上的 Chrome 或 Edge 打开「永兴校园_同一世界.html」即可离线游玩。建模时可将模型包中的静态 GLB 导入 Blender。行走、寻路和播放功能在网页里运行。

## 主席台广播站

1. 在校园总览点「去广播站」。漫游时也可从目的地选择「校园广播站」，点「跑过去」。角色会从一中西看台的侧梯走上体艺馆前的主席台。调试时可在网页地址末尾加 `#radio` 直接到台前。
2. 靠近混音台，按 **B** 或点「操作广播台」。点「试铃」检查音箱，或用「本地选歌」多选音频，再按播放。支持暂停、拖动进度、上一首、下一首、列表循环与调音量。格式由浏览器决定，建议用 MP3 或 WAV。
3. 按 **Esc** 或关闭面板即可离台。音乐随角色与两侧音箱的距离和朝向变化，进入教学楼后声音会变闷。远处点播放提示可静音。切歌请回到操作台。

文件仅在当前页面中播放，不上传、不保存到仓库。重新打开网页需重新选歌。音箱、控制台和话筒是游戏场景中的物件。没有开启麦克风，也没有跨设备同步音乐。

![体艺馆主席台与本地播放器](preview/radio.png)

## 双校园漫游

点「走去教室」观看从操场到教室的完整路线，或点「人物漫游」自己走。

![双校园全景](preview/campus.png)

| 同学和操场 | 二层教室 |
| --- | --- |
| ![校服人物](preview/friends.png) | ![教学楼内景](preview/classroom.png) |

建筑尺度和二层教室位置按照片估计。项目包含姓名和历史照片，仅在授权团队中使用。请勿公开发布原始版本。

## 一起开发

从 [main 分支](https://github.com/bitlizhaoheng-spec/yongxing-campus/tree/main) 克隆项目。只想体验或在 Blender 里查看模型时，直接下载页首对应的 ZIP 即可。当前版本支持多人协作开发，游戏在本机单人运行。

安装 Python 3.11 后在项目根目录运行以下命令。打包只用 Python 标准库。

    python build.py

双击 dist/index.html 试玩。每次改完代码或贴图，重新运行上面的命令并刷新浏览器。请将改动保存在源文件里，重新打包会覆盖 dist 中的生成文件。

| 想改的内容 | 从这里开始 |
| --- | --- |
| 老一中、树德、操场和校门 | [src/campus](src/campus) |
| 教室、外廊和楼梯 | [src/interior](src/interior) |
| 同学、球员和路人 | [src/actors](src/actors) |
| 足球、控球与训练 | [src/football](src/football) |
| 主席台控制台、播放列表、声场和楼梯 | [src/radio](src/radio) |
| 碰撞、路径和相机 | [src/navigation](src/navigation) |
| 渲染、贴图与界面 | [src/render](src/render) 和 [src/ui](src/ui) |
| 实景对照和静态展览 | [src/exhibit](src/exhibit) 和 [assets](assets) |

[拼接清单](src/order.txt) 决定源码片段的顺序。部分片段共享变量和函数作用域，打包时原样相连。新增文件后记得在清单中写入相对 src 的路径。用 @@asset:文件名.jpg@@ 引用 assets 中的资源，文件名使用英文字母、数字、点、短横线或下划线，支持 jpg 和 png。

### 分工示例

1. 开工前在 Issues 里认领一个区域，写清负责的楼或功能。每个人从最新 main 建自己的分支，例如 model/gate 和 gameplay/ball。
2. 在各自分支修改小范围源文件并重新打包。Blender 中的整校 GLB 用作比例和位置参照。单独编辑的物件请记录尺寸、坐标和朝向，当前网页不会自动读取另存的 GLB。
3. 推送分支并发起 Pull Request，附上前后截图和复现视角，邀请队友检查后合并。请勿提交整个导出包、个人配置或未经许可的照片。

### 可选的回归测试和模型导出

在已安装 Chrome 的电脑上，先完成打包，再运行下列命令。推荐在 Python 3.11 虚拟环境内安装测试依赖。

    python -m pip install -r requirements-dev.txt
    python tools/verify_all.py probe
    python tools/verify_radio.py
    python tools/world_export.py

行走测试会逐个检查 29 名角色进出教学楼，并记录路人移动情况。广播站测试用临时生成的测试音频核对离线播放和操作距离。最后一条命令导出 dist/校园与人物_同一世界.glb，检查报告保存在 dist/qa 下。

Three.js 的许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
