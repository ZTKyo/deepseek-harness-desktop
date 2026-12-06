// secret-gate-client —— host 侧占位插件
//
// 本文件是 cordis loader 导入该包时的 node 侧入口（loader 必须先成功
// import entry 才能建立 fiber，client-modules 才会把 ./client.js 扫描进
// 浏览器启动图）。实际逻辑全在 ./client.js（浏览器端）；这里保持空操作。
export const name = "secret-gate-client";
export const inject = [];

function apply() {
	// 无 host 侧行为；浏览器逻辑见 ./client.js
}

export { apply };
