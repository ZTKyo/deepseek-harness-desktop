// secret-gate-client —— 密钥安全面板（浏览器端 bundle）
//
// 行为：
//   1. 监听当前会话的对话快照，发现 agent 调用 request_secret 工具时
//      自动弹出密码遮罩填写框（ref/label/hint 由工具参数预填）。
//   2. 用户提交 → api.credentials.set(ref, value) 直接写入凭据库
//      （~/.dsh/.credentials.yaml），值不经过聊天文本；
//      成功后向会话投递一条"已存入 ref"的用户消息通知 agent，
//      agent 再通过 read_secret 工具读取真实值使用。
//   3. 用户在聊天里发送 /secrets（或 /密钥）可手动打开面板，
//      "已存密钥"页签列出本浏览器保存过的密钥（只显示名称），可删除。
//
// 格式：window.__ModuleLoader__.load({id, factory}) —— 懒 CJS 工厂。
// id 必须与 cordis entry 的 name（包名 'secret-gate-client'）一致。
// 无第三方依赖（纯 DOM），inject 服务：connection（api）、sessions。

window.__ModuleLoader__.load({
	id: "secret-gate-client",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;

		const name = "secret-gate-client";
		const inject = ["connection", "sessions"];
		const LS_KEY = "secret-gate.refs.v1";
		const COMMANDS = ["/secrets", "/密钥", "/secret"];
		const REF_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

		// ---------- 样式（一次性注入） ----------
		const CSS_TAG = "@dsh/secret-gate-client/styles";
		const CSS = [
			".sg-overlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45);font-family:system-ui,-apple-system,'Segoe UI',Roboto,'Microsoft YaHei',sans-serif}",
			".sg-overlay.sg-open{display:flex}",
			".sg-card{width:min(460px,calc(100vw - 32px));max-height:min(82vh,680px);display:flex;flex-direction:column;background:#ffffff;color:#1f2328;border-radius:14px;box-shadow:0 16px 48px rgba(0,0,0,.35);overflow:hidden}",
			"@media (prefers-color-scheme:dark){.sg-card{background:#202024;color:#e8e8ea}}",
			".sg-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(127,127,127,.28);flex-shrink:0}",
			".sg-title{font-size:15px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".sg-close{background:none;border:none;color:inherit;font-size:14px;cursor:pointer;opacity:.55;padding:4px 9px;border-radius:7px;line-height:1}",
			".sg-close:hover{opacity:1;background:rgba(127,127,127,.18)}",
			".sg-tabs{display:flex;gap:4px;padding:10px 14px 0;flex-shrink:0}",
			".sg-tab{background:none;border:none;color:inherit;opacity:.55;font-size:13px;cursor:pointer;padding:6px 12px;border-radius:8px}",
			".sg-tab:hover{opacity:.85;background:rgba(127,127,127,.12)}",
			".sg-tab-active{opacity:1;background:rgba(80,120,255,.16);font-weight:600}",
			".sg-body{overflow-y:auto;padding:14px 16px 10px;flex:auto;min-height:0}",
			".sg-view{display:none}",
			".sg-view-active{display:block}",
			".sg-label{font-size:16px;font-weight:600;margin-bottom:4px}",
			".sg-hint{font-size:12.5px;opacity:.75;margin-bottom:12px;line-height:1.55;white-space:pre-wrap}",
			".sg-field{display:flex;flex-direction:column;gap:5px;margin-bottom:12px}",
			".sg-field-name{font-size:12px;opacity:.7}",
			".sg-field input{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid rgba(127,127,127,.4);background:rgba(127,127,127,.08);color:inherit;font-size:14px;outline:none}",
			".sg-field input:focus{border-color:rgba(80,120,255,.85);box-shadow:0 0 0 2px rgba(80,120,255,.22)}",
			".sg-show{display:flex;align-items:center;gap:7px;font-size:12.5px;opacity:.8;margin:2px 0 12px;cursor:pointer;user-select:none}",
			".sg-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px}",
			".sg-btn{background:rgba(127,127,127,.14);border:none;color:inherit;font-size:13.5px;font-weight:600;cursor:pointer;padding:8px 18px;border-radius:9px}",
			".sg-btn:hover:not(:disabled){background:rgba(127,127,127,.24)}",
			".sg-btn:disabled{opacity:.5;cursor:default}",
			".sg-btn-submit{background:#4a7dff;color:#fff}",
			".sg-btn-submit:hover:not(:disabled){background:#3b6ae8}",
			".sg-btn-del{background:none;border:1px solid rgba(220,80,80,.55);color:#e05656;font-size:12px;padding:4px 12px;border-radius:8px}",
			".sg-btn-del:hover:not(:disabled){background:rgba(220,80,80,.12)}",
			".sg-feedback{flex-shrink:0;min-height:18px;padding:2px 16px 12px;font-size:12.5px;color:#1a7f37;line-height:1.5}",
			".sg-feedback.sg-error{color:#d1242f}",
			".sg-empty{font-size:13px;opacity:.65;padding:14px 2px}",
			".sg-row{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid rgba(127,127,127,.14)}",
			".sg-row:last-child{border-bottom:none}",
			".sg-row-info{font-size:13.5px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".sg-row-status{font-size:11.5px;opacity:.6;flex:auto;text-align:right}",
			".sg-row-status.sg-error{color:#d1242f;opacity:1}"
		].join("\n");

		function ensureCss() {
			if (typeof document === "undefined") return;
			if (document.querySelector("style[data-plugin-css=\"" + CSS_TAG + "\"]")) return;
			const tag = document.createElement("style");
			tag.dataset.plugin = "secret-gate-client";
			tag.dataset.pluginCss = CSS_TAG;
			tag.textContent = CSS;
			document.head.appendChild(tag);
		}

		// ---------- 工具函数 ----------
		function textOf(blocks) {
			let out = "";
			for (const b of blocks || []) if (b && b.type === "text") out += b.text;
			return out;
		}

		function parseArgs(raw) {
			try {
				const v = JSON.parse(raw);
				return v && typeof v === "object" ? v : {};
			} catch {
				return {};
			}
		}

		function loadRefs() {
			try {
				const raw = localStorage.getItem(LS_KEY);
				if (raw) {
					const arr = JSON.parse(raw);
					if (Array.isArray(arr)) return arr;
				}
			} catch {
				// 忽略
			}
			return [];
		}

		function rememberRef(ref, label) {
			const list = loadRefs().filter((i) => i.ref !== ref);
			list.unshift({ ref, label, at: Date.now() });
			try {
				localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0, 50)));
			} catch {
				// 忽略
			}
		}

		function forgetRef(ref) {
			try {
				localStorage.setItem(LS_KEY, JSON.stringify(loadRefs().filter((i) => i.ref !== ref)));
			} catch {
				// 忽略
			}
		}

		// ---------- 插件主体 ----------
		function apply(ctx) {
			const api = ctx.connection.api;
			const sessions = ctx.sessions;
			let session = null;
			let unsubSession = null;
			let unsubList = null;
			let overlay = null;
			let lastSeq = -1; // 已扫描的事件游标（按节点 seq）

			// ---------- 面板骨架 ----------
			function ensureOverlay() {
				if (overlay && overlay.isConnected) return overlay;
				overlay = document.createElement("div");
				overlay.className = "sg-overlay";
				overlay.innerHTML = [
					'<div class="sg-card" role="dialog" aria-modal="true">',
					'<div class="sg-head"><span class="sg-title">密钥面板</span>',
					'<button type="button" class="sg-close" aria-label="关闭">✕</button></div>',
					'<div class="sg-tabs">',
					'<button type="button" class="sg-tab sg-tab-fill" data-tab="fill">填写密钥</button>',
					'<button type="button" class="sg-tab sg-tab-manage" data-tab="manage">已存密钥</button>',
					"</div>",
					'<div class="sg-body">',
					'<div class="sg-view sg-view-fill"></div>',
					'<div class="sg-view sg-view-manage"></div>',
					"</div>",
					'<div class="sg-feedback" role="status"></div>',
					"</div>"
				].join("");
				document.body.appendChild(overlay);
				overlay.addEventListener("click", (ev) => {
					if (ev.target === overlay) hideOverlay();
				});
				overlay.querySelector(".sg-close").addEventListener("click", hideOverlay);
				overlay.querySelectorAll(".sg-tab").forEach((btn) => {
					btn.addEventListener("click", () => switchTab(btn.dataset.tab, null));
				});
				return overlay;
			}

			function showOverlay() {
				ensureOverlay();
				overlay.classList.add("sg-open");
			}

			function hideOverlay() {
				if (overlay) overlay.classList.remove("sg-open");
			}

			function setFeedback(msg, isError) {
				const el = ensureOverlay().querySelector(".sg-feedback");
				el.textContent = msg || "";
				el.classList.toggle("sg-error", !!isError);
			}

			function switchTab(tab, req) {
				const ov = ensureOverlay();
				const wantFill = tab === "fill";
				ov.classList.toggle("sg-tab-fill-active", wantFill);
				ov.classList.toggle("sg-tab-manage-active", !wantFill);
				ov.querySelector(".sg-tab-fill").classList.toggle("sg-tab-active", wantFill);
				ov.querySelector(".sg-tab-manage").classList.toggle("sg-tab-active", !wantFill);
				ov.querySelector(".sg-view-fill").classList.toggle("sg-view-active", wantFill);
				ov.querySelector(".sg-view-manage").classList.toggle("sg-view-active", !wantFill);
				if (wantFill) renderFill(req);
				else renderManage();
			}

			// ---------- 填写视图 ----------
			function renderFill(req) {
				const view = ensureOverlay().querySelector(".sg-view-fill");
				const reqLabel = req && req.label ? req.label : "保存密钥";
				const reqHint = req && req.hint ? req.hint : "";
				const reqRef = req && req.ref ? req.ref : "";
				view.innerHTML = [
					'<div class="sg-label"></div>',
					'<div class="sg-hint" style="display:none"></div>',
					'<label class="sg-field"><span class="sg-field-name">凭据名称（ref，字母/数字/下划线）</span>',
					'<input class="sg-ref" type="text" spellcheck="false" placeholder="如 GITHUB_TOKEN" /></label>',
					'<label class="sg-field"><span class="sg-field-name">密钥值（输入时遮罩显示）</span>',
					'<input class="sg-value" type="password" autocomplete="off" spellcheck="false" placeholder="粘贴或输入密钥" /></label>',
					'<label class="sg-show"><input type="checkbox" class="sg-reveal" /> 显示明文</label>',
					'<div class="sg-actions">',
					'<button type="button" class="sg-btn sg-btn-cancel">取消</button>',
					'<button type="button" class="sg-btn sg-btn-submit">保存</button>',
					"</div>"
				].join("");
				view.querySelector(".sg-label").textContent = reqLabel;
				const hintEl = view.querySelector(".sg-hint");
				if (reqHint) {
					hintEl.textContent = reqHint;
					hintEl.style.display = "";
				}
				const refInput = view.querySelector(".sg-ref");
				const valInput = view.querySelector(".sg-value");
				refInput.value = reqRef;
				view.querySelector(".sg-reveal").addEventListener("change", (ev) => {
					valInput.type = ev.target.checked ? "text" : "password";
				});
				view.querySelector(".sg-btn-cancel").addEventListener("click", hideOverlay);
				view.querySelector(".sg-btn-submit").addEventListener("click", () => {
					const ref = refInput.value.trim();
					const value = valInput.value;
					if (!REF_RE.test(ref)) {
						setFeedback("凭据名称需为字母/数字/下划线组合，如 GITHUB_TOKEN", true);
						return;
					}
					if (!value) {
						setFeedback("密钥值不能为空", true);
						return;
					}
					submitSecret(req, ref, value);
				});
				valInput.addEventListener("keydown", (ev) => {
					if (ev.key === "Enter") {
						ev.preventDefault();
						view.querySelector(".sg-btn-submit").click();
					}
				});
				setTimeout(() => valInput.focus(), 40);
			}

			async function submitSecret(req, ref, value) {
				const submitBtn = ensureOverlay().querySelector(".sg-btn-submit");
				submitBtn.disabled = true;
				setFeedback("正在保存…", false);
				try {
					const resp = await api.credentials.set({ ref, value });
					const result = resp && resp.result ? resp.result : null;
					if (!result || result.ok !== true) {
						const err = result && result.error ? result.error : null;
						const code = err ? err.code : "unknown";
						const msg = describeReject(err, code, ref);
						setFeedback(msg, true);
						submitBtn.disabled = false;
						return;
					}
					// 本地登记（仅元数据）
					rememberRef(ref, req && req.label ? req.label : ref);
					// 通知 agent（不携带密钥值）：实时取当前会话 id，经 wire 投递
					const label = req && req.label ? req.label : ref;
					const note = "密钥「" + label + "」已通过安全面板保存到凭据库（ref " + ref + "），全程未经过聊天文本。请使用 read_secret 工具读取使用。";
					let notified = false;
					try {
						const snap = sessions.list.getSnapshot();
						const sid = snap && snap.current;
						if (sid) {
							const pr = await api.sessions.prompt({ sessionId: sid, mode: "queue", content: [{ type: "text", text: note }] });
							notified = pr && pr.result && pr.result.ok === true;
						}
					} catch {
						notified = false;
					}
					hideOverlay();
					setFeedback(notified ? "已保存并通知 agent。" : "已保存（自动通知失败，请手动告知 agent）。", !notified);
				} catch (e) {
					setFeedback("保存失败：" + (e && e.message ? e.message : String(e)), true);
					submitBtn.disabled = false;
				}
			}

			/** 把 credentials.set/unset 的拒绝错误翻译成准确的中文提示（不再臆断为环境变量遮蔽）。 */
			function describeReject(err, code, ref) {
				if (code !== "credential-rejected" || !err || !err.message) {
					return "保存失败：" + (err ? err.message : String(code));
				}
				const m = err.message;
				if (m.indexOf("read-only") >= 0 || m.indexOf("shadow") >= 0 || m.indexOf("supplied read-only") >= 0) {
					return "保存被拒绝：环境变量 " + ref + " 正在遮蔽该凭据（系统级变量优先）。请换一个 ref 名称，或在系统环境变量中移除同名项。";
				}
				if (m.indexOf("writer lock") >= 0 || m.indexOf("timed out") >= 0) {
					return "保存失败：凭据库正在被另一个写入操作占用（写入锁超时）。请稍等几秒再点一次保存；若持续失败，重启 dsh 服务即可恢复。";
				}
				if (m.indexOf("SAFE_DELETE") >= 0 || m.indexOf("safe-delete") >= 0) {
					return "保存失败：文件安全策略拦截了本次写入（批量删除保护触发）。请稍后重试，或先让正在运行的任务结束。";
				}
				return "保存失败：" + m;
			}

			// ---------- 管理视图 ----------
			function renderManage() {
				const view = ensureOverlay().querySelector(".sg-view-manage");
				const list = loadRefs();
				view.innerHTML = "";
				if (list.length === 0) {
					const empty = document.createElement("div");
					empty.className = "sg-empty";
					empty.textContent = "本浏览器还没有通过面板保存过密钥。";
					view.appendChild(empty);
					return;
				}
				for (const item of list) {
					const row = document.createElement("div");
					row.className = "sg-row";
					const info = document.createElement("span");
					info.className = "sg-row-info";
					info.textContent = item.ref + (item.label && item.label !== item.ref ? "（" + item.label + "）" : "");
					const status = document.createElement("span");
					status.className = "sg-row-status";
					status.textContent = "检查中…";
					const del = document.createElement("button");
					del.type = "button";
					del.className = "sg-btn sg-btn-del";
					del.textContent = "删除";
					del.addEventListener("click", async () => {
						del.disabled = true;
						try {
							const resp = await api.credentials.unset({ ref: item.ref });
							const result = resp && resp.result ? resp.result : null;
							if (!result || result.ok !== true) {
								const err = result && result.error ? result.error : null;
								status.textContent = err && err.message && err.message.indexOf("SAFE_DELETE") >= 0
									? "删除失败（文件安全策略拦截）"
									: "删除失败";
								status.classList.add("sg-error");
								del.disabled = false;
								return;
							}
							forgetRef(item.ref);
							row.remove();
						} catch {
							status.textContent = "删除失败";
							status.classList.add("sg-error");
							del.disabled = false;
						}
					});
					row.append(info, status, del);
					view.appendChild(row);
					// 异步查询配置状态（不返回值）
					api.credentials.describe({ refs: [item.ref] }).then((resp) => {
						const result = resp && resp.result ? resp.result : null;
						const v = result && result.ok === true ? result.value.credentials[item.ref] : undefined;
						status.textContent = v
							? (v.configured ? "已配置（" + (v.source || "file") + "）" : "未配置")
							: "状态未知";
					}).catch(() => {
						status.textContent = "状态未知";
					});
				}
			}

			// ---------- 会话快照扫描 ----------
			function bindSession(id) {
				if (unsubSession) {
					unsubSession();
					unsubSession = null;
				}
				session = null;
				let b = null;
				try {
					b = sessions.binding(id);
				} catch {
					b = null;
				}
				if (b && b.session) {
					session = b.session;
					try {
						unsubSession = session.subscribe(onSnapshot);
					} catch {
						session = null;
					}
				}
				if (session) seedCursor();
			}

			function seedCursor() {
				// 只建立游标：历史节点不触发（避免刷新后旧请求重复弹窗）
				let maxSeq = -1;
				try {
					const s = session.getSnapshot();
					if (s) {
						for (const n of s.nodes || []) {
							if (typeof n.seq === "number" && n.seq > maxSeq) maxSeq = n.seq;
						}
					}
				} catch {
					// 忽略
				}
				lastSeq = maxSeq;
			}

			function onSnapshot() {
				if (!session) return;
				let snap = null;
				try {
					snap = session.getSnapshot();
				} catch {
					return;
				}
				if (!snap) return;
				const nodes = snap.nodes || [];
				let maxSeq = lastSeq;
				for (const node of nodes) {
					if (!node || typeof node.seq !== "number") continue;
					if (node.seq > maxSeq) maxSeq = node.seq;
					if (node.seq <= lastSeq) continue;
					if (node.kind === "assistant") {
						for (const blk of node.blocks || []) {
							if (blk && blk.kind === "tool-call" && blk.name === "request_secret") {
								const a = parseArgs(blk.argsRaw);
								if (typeof a.ref !== "string") continue;
								showOverlay();
								setFeedback("", false);
								switchTab("fill", {
									ref: a.ref,
									label: typeof a.label === "string" && a.label ? a.label : a.ref,
									hint: typeof a.hint === "string" ? a.hint : ""
								});
							}
						}
					} else if (node.kind === "user") {
						const t = textOf(node.content).trim();
						if (COMMANDS.indexOf(t) >= 0) {
							showOverlay();
							setFeedback("", false);
							switchTab("manage", null);
						}
					}
				}
				lastSeq = maxSeq;
			}

			// ---------- 生命周期 ----------
			ensureCss();
			unsubList = sessions.list.subscribe(() => {
				let snap = null;
				try {
					snap = sessions.list.getSnapshot();
				} catch {
					return;
				}
				const id = snap && snap.current;
				if (id) bindSession(id);
			});
			let snap0 = null;
			try {
				snap0 = sessions.list.getSnapshot();
			} catch {
				snap0 = null;
			}
			if (snap0 && snap0.current) bindSession(snap0.current);

			ctx.effect(() => () => {
				if (unsubSession) unsubSession();
				if (unsubList) unsubList();
				if (overlay && overlay.isConnected) overlay.remove();
			}, "secret-gate-client: overlay");
		}

		exports.name = name;
		exports.inject = inject;
		exports.apply = apply;
		return module.exports;
	}
});
