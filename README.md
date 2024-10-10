# Polyv 观看端 Demo

## 介绍

- 为了让客户能够更便捷、友好地定制观看页，保利威推出了**POLYV 直播观看 SDK(小程序版，以下简称小程序 SDK)**，并将该 SDK 拆分成 UI 层和逻辑层
- 该开源项目对应 **小程序 SDK** 的 UI 层，需要搭配逻辑层 [@polyv/live-watch-miniprogram-sdk](https://www.npmjs.com/package/@polyv/live-watch-miniprogram-sdk) 一起使用
- **注意:** 使用前请先阅读仓库中的 `LICENSE` 文件和 `CHANGELOG` 文件

## 项目说明

该开源项目基于 `typescript@4.x + gulp@4.x` 实现的原生微信小程序应用，除 `@polyv/live-watch-miniprogram-sdk` 外，还集成了其他**保利威 npm 库**和部分第三方开源工具库

| 保利威 npm 库 | 备注  |
| :---------- | :---- |
| [@polyv/utils](https://www.npmjs.com/package/@polyv/utils) | POLYV 工具函数库 |
| [@polyv/eslint-config](https://www.npmjs.com/package/@polyv/eslint-config) | POLYV 前端工程 ESLint 通用配置 |
| [@polyv/async-validator](https://www.npmjs.com/package/@polyv/async-validator)  | 表单验证工具（经改造后可在原生小程序中适用） |
| [@polyv/miniprogram-cli](https://www.npmjs.com/package/@polyv/miniprogram-cli)  | 基于 gulp 开发的小程序脚手架【暂不对外提供文档】 |

## 项目运行

项目运行前请**注意**

- 确保 `node` 版本 `^14.15.4 || >=16.0.0`
- 了解保利威基础业务概念，比如：频道号(channelId)
- 由于项目初始化会自动设置 `husky` 钩子，请确保项目根目录存在 `.git` 文件夹，或者通过这篇[文档](https://typicode.github.io/husky/#/?id=custom-directory)指定对应的 `.git` 文件夹位置。如果完全不使用 `git`，请删除 `package.json` 中的 `prepare` 脚本命令

### 第一步：安装

```sh
npm ci #安装依赖，如果 CI 失败，请试一下 npm ci --no-cache --registry=https://registry.npmmirror.com/
```

### 第二步：运行项目

在运行项目前需要在项目根目录的 `project.config.json` 文件补充 `appid` 字段，补充后运行以下命令：

```sh
npm run dev
```

### 第三步：打开项目

打开微信开发者工具的小程序模式，导入项目根目录即可打开。

## 项目构建

小程序 Demo 使用到的静态资源（如图片、字体文件）都存放在 static 目录中，运行 dev 时脚手架会创建本地服务并将指向 static 目录，详细逻辑可搜索项目中的 `PUBLIC_PATH` 关键字。

因此在 dev 预览小程序时，静态资源引用的是本地服务的地址，如果开发者需要发布小程序，请根据指引进行构建：

### 第一步：发布 static 目录

将根目录的 `static` 发布到在线服务器，并修改 `build/build-config.js` 文件的 `publicPathProd` 为静态文件的访问目录。

### 第二步：执行构建

执行以下命令构建小程序：

```sh
npm run build
```

构建完成后，会输出 `dist` 目录，该目录为小程序的运行代码。

### 第三步：上传代码

微信开发者工具导入项目根目录，并根据[官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/quickstart/release.html#%E5%8F%91%E5%B8%83%E4%B8%8A%E7%BA%BF)进行发布上线。
