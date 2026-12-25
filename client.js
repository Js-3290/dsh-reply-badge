window.__ModuleLoader__.load({
  id: 'dsh-reply-badge',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'settings.replyBadge'
    const COOKIE_NAME = 'dsh_reply_badge_settings'
    const DEFAULTS = Object.freeze({
      enabled: true,
      replyEnabled: true,
      permissionEnabled: true,
      timing: 'background',
    })
    const TEST_TTL_MS = 60_000
    const NOTIFY_STATE_LIMIT = 400
    const REPLY_EXCERPT_LIMIT = 140

    /** Simplified Chinese dictionary (key-set source of truth). */
    const zh = {
      'nav': '回复提醒',
      'title': '回复提醒与未读角标',
      'subtitle': '回复完成、等待权限请求时发出系统通知，并在应用图标上显示待处理会话数量。',
      'master.title': '启用提醒',
      'master.description': '总开关。关闭后停止自动提醒并清除角标；测试按钮仍可检查系统能力。',
      'reply.title': '回复完成时提醒',
      'reply.description': '主会话的一轮回复结束时提醒；后台子代理的完成不提醒。',
      'permission.title': '每次需要授予权限时提醒',
      'permission.description': '每次出现新的权限请求（工具授权、阻塞式确认或计划审批）时提醒；同一请求的界面重绘不会重复提醒。',
      'timing.title': '提醒时机',
      'timing.description': '控制系统通知何时弹出；未读角标始终按待处理会话统计。',
      'timing.background': '仅窗口在后台或非当前会话时',
      'timing.always': '每次都提醒（含前台）',
      'test.title': '测试',
      'test.description': '发送一条测试通知并临时增加 1 个角标计数；点击测试通知可聚焦窗口、跳转到当前会话并清除该测试角标。',
      'test.reply': '测试回复提醒 + 角标(1)',
      'test.permission': '测试权限授权提醒 + 角标(1)',
      'test.working': '正在发送…',
      'test.sent': '测试提醒已发送，角标已更新。',
      'test.sentNoBadge': '测试通知已发送；当前环境未提供图标角标 API，角标未设置。',
      'test.notifyFailed': '系统通知未能发送，请检查系统通知权限。',
      'current.title': '当前状态',
      'current.unread': '未读回复会话',
      'current.pending': '运行时待处理',
      'current.badge': '图标角标',
      'cap.notification': '系统通知',
      'cap.badge': '角标 API',
      'cap.available': '可用',
      'cap.unavailable': '不可用',
      'cap.denied': '已拒绝',
      'cap.notRequested': '未授权（测试时会请求）',
      'cap.deniedHint': '系统通知已被拒绝，请在系统设置中为 DeepSeek Harness 开启通知。',
      'loading': '正在读取设置…',
      'unavailable': '当前运行时没有提供此插件的设置项。',
      'readOnly': '当前会话中的设置为只读。',
      'saveFailed': '保存失败，请稍后重试。',
      'note': '普通回复的未读会在窗口聚焦并查看该会话后清除；等待处理的权限请求只有在该会话全部允许、拒绝或取消后才会从角标中移除，仅切换窗口不会清除它。设置仅保存在当前设备的浏览器中（Cookie）。',
      'notify.appName': 'DeepSeek Harness',
      'notify.replyDone': '回复已完成',
      'notify.tapToView': '点击返回会话查看结果',
      'notify.permissionPrefix': '需要授权',
      'notify.questionPrefix': '需要确认',
      'notify.planPrefix': '需要确认计划',
      'notify.genericPrefix': '需要处理',
      'notify.toolLabel': '工具：',
      'notify.questionDetail': '请回答：',
      'notify.planDetail': '请审阅计划：',
      'notify.permissionFallback': '有新的权限请求等待你确认',
      'notify.questionFallback': '有一个确认请求等待你处理',
      'notify.tapToHandle': '点击查看并处理',
      'notify.testSession': '测试会话',
      'notify.testReplyBody': '回复已完成 · 这是一条测试回复摘要。真实通知会直接展示本轮回复的开头内容；回复较长时会以省略号结尾。',
      'notify.testPermissionBody': '工具：pwsh · 这是一条测试提醒，点击查看会话。',
      'notify.subagentFallback': '子代理会话',
      'notify.sessionFallback': '会话',
    }

    /** English dictionary. */
    const en = {
      'nav': 'Reply reminders',
      'title': 'Reply and permission reminders',
      'subtitle': 'Get a system notification when a reply completes or a permission request needs you, and see pending sessions on the app icon.',
      'master.title': 'Enable reminders',
      'master.description': 'Master switch. Turning it off stops automatic notifications and clears the badge; the test buttons still check system support.',
      'reply.title': 'Remind when a reply completes',
      'reply.description': 'Fires when a main-session turn finishes. Background subagent completions are excluded.',
      'permission.title': 'Remind for every permission request',
      'permission.description': 'Fires for every new permission request (tool approval, blocking question, or plan approval). UI redraws of the same request do not notify again.',
      'timing.title': 'When to notify',
      'timing.description': 'Controls when the system notification appears. The badge always reflects pending sessions.',
      'timing.background': 'Only when the window is in the background or another session is active',
      'timing.always': 'Always (including the foreground)',
      'test.title': 'Test',
      'test.description': 'Sends a test notification and adds 1 to the badge count. Click the test notification to focus the window, open the current session, and clear that test badge.',
      'test.reply': 'Test reply reminder + badge (1)',
      'test.permission': 'Test permission reminder + badge (1)',
      'test.working': 'Sending…',
      'test.sent': 'Test notification sent; the badge was updated.',
      'test.sentNoBadge': 'Test notification sent; this runtime does not expose the icon Badging API, so no badge was set.',
      'test.notifyFailed': 'The system notification could not be sent. Check the system notification settings.',
      'current.title': 'Current state',
      'current.unread': 'Unread reply sessions',
      'current.pending': 'Live pending',
      'current.badge': 'Icon badge',
      'cap.notification': 'System notifications',
      'cap.badge': 'Badging API',
      'cap.available': 'available',
      'cap.unavailable': 'unavailable',
      'cap.denied': 'denied',
      'cap.notRequested': 'not granted (requested by the test button)',
      'cap.deniedHint': 'System notifications are denied. Enable notifications for DeepSeek Harness in the system settings.',
      'loading': 'Loading settings…',
      'unavailable': 'This runtime does not expose settings for this plugin.',
      'readOnly': 'Settings are read-only in this session.',
      'saveFailed': 'Saving failed. Please try again.',
      'note': 'Unread replies clear when the window is focused and you view that session. A pending permission request leaves the badge only after every request in that session was allowed, rejected, or cancelled; switching windows does not clear it. Settings are stored on this device only (cookie).',
      'notify.appName': 'DeepSeek Harness',
      'notify.replyDone': 'Reply completed',
      'notify.tapToView': 'Click to open the session and see the result',
      'notify.permissionPrefix': 'Permission needed',
      'notify.questionPrefix': 'Confirmation needed',
      'notify.planPrefix': 'Plan approval needed',
      'notify.genericPrefix': 'Action needed',
      'notify.toolLabel': 'Tool: ',
      'notify.questionDetail': 'Please answer: ',
      'notify.planDetail': 'Please review the plan: ',
      'notify.permissionFallback': 'A new permission request is waiting for your confirmation',
      'notify.questionFallback': 'A confirmation request is waiting for your answer',
      'notify.tapToHandle': 'Click to open and handle it',
      'notify.testSession': 'Test session',
      'notify.testReplyBody': 'Reply completed · This is a test reply excerpt. Real notifications show the opening of the reply; long replies end with an ellipsis.',
      'notify.testPermissionBody': 'Tool: pwsh · This is a test notification. Click to open the session.',
      'notify.subagentFallback': 'Subagent session',
      'notify.sessionFallback': 'Session',
    }

    const CSS = [
      '.dsh-reply-badge-section{display:flex;flex-direction:column;width:100%;color:var(--dsw-alias-label-primary);}',
      '.dsh-reply-badge-head h2{margin:0;font-size:16px;font-weight:600;line-height:24px;}',
      '.dsh-reply-badge-subtitle{margin:4px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;}',
      '.dsh-reply-badge-head{padding-bottom:8px;}',
      '.dsh-reply-badge-group-title{margin:20px 0 0;font-size:14px;font-weight:500;line-height:20px;}',
      '.dsh-reply-badge-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:14px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2);}',
      '.dsh-reply-badge-row-text{min-width:0;}',
      '.dsh-reply-badge-row-title{font-size:14px;line-height:20px;}',
      '.dsh-reply-badge-row-desc{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;}',
      '.dsh-reply-badge-switch{position:relative;flex:none;width:44px;height:24px;padding:0;border:0;border-radius:12px;background:var(--dsw-alias-border-l4);cursor:pointer;transition:background .15s;}',
      '.dsh-reply-badge-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary);}',
      '.dsh-reply-badge-switch:disabled{opacity:.5;cursor:default;}',
      '.dsh-reply-badge-switch:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px;}',
      '.dsh-reply-badge-knob{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s;}',
      '.dsh-reply-badge-switch[aria-checked="true"] .dsh-reply-badge-knob{transform:translateX(20px);}',
      '.dsh-reply-badge-options{display:flex;flex-direction:column;gap:8px;padding:0 0 14px;border-bottom:0.5px solid var(--dsw-alias-border-l2);}',
      '.dsh-reply-badge-radio{display:flex;align-items:center;gap:8px;font-size:13px;line-height:20px;cursor:pointer;}',
      '.dsh-reply-badge-radio input{accent-color:var(--dsw-alias-state-business-primary);margin:0;}',
      '.dsh-reply-badge-radio input:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px;}',
      '.dsh-reply-badge-radio.is-disabled{color:var(--dsw-alias-label-tertiary);cursor:default;}',
      '.dsh-reply-badge-actions{display:flex;flex-wrap:wrap;gap:8px;padding:4px 0 0;}',
      '.dsh-reply-badge-btn{height:32px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1;cursor:pointer;}',
      '.dsh-reply-badge-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);}',
      '.dsh-reply-badge-btn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px;}',
      '.dsh-reply-badge-btn:disabled{opacity:.5;cursor:default;}',
      '.dsh-reply-badge-feedback{margin-top:8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-reply-badge-feedback.is-error{color:var(--dsw-alias-state-error-primary);}',
      '.dsh-reply-badge-current{margin-top:20px;padding:12px 14px;border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-module-platform);}',
      '.dsh-reply-badge-current-title{font-size:13px;font-weight:500;line-height:20px;}',
      '.dsh-reply-badge-grid{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:6px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-reply-badge-grid b{font-weight:600;color:var(--dsw-alias-label-primary);margin-left:4px;}',
      '.dsh-reply-badge-cap{margin-top:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}',
      '.dsh-reply-badge-note{margin:12px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);}',
    ].join('')

    function clip(text, max) {
      const value = String(text ?? '').replace(/\s+/gu, ' ').trim()
      if (value.length <= max) return value
      return value.slice(0, Math.max(0, max - 1)) + '…'
    }

    function clipCodePoints(text, max) {
      const chars = Array.from(String(text ?? ''))
      if (chars.length <= max) return chars.join('')
      return chars.slice(0, max).join('').replace(/\s+$/u, '') + '…'
    }

    /** Turn the final assistant text into a compact, readable toast excerpt. */
    function replyExcerpt(raw) {
      let value = String(raw ?? '')
      value = value.replace(/```[^\n]*\n?/gu, ' ')
      value = value.replace(/`([^`]+)`/gu, '$1')
      value = value.replace(/!\[([^\]]*)\]\([^)]*\)/gu, '$1')
      value = value.replace(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
      value = value.replace(/\*\*([^*]+)\*\*/gu, '$1')
      value = value.replace(/(^|\n)\s{0,3}#{1,6}\s+/gu, '$1')
      value = value.replace(/\s+/gu, ' ').trim()
      if (value === '') return ''
      return clipCodePoints(value, REPLY_EXCERPT_LIMIT)
    }

    function normalizeSettings(input) {
      const value = input && typeof input === 'object' ? input : {}
      return {
        enabled: value.enabled !== false,
        replyEnabled: value.replyEnabled !== false,
        permissionEnabled: value.permissionEnabled !== false,
        timing: value.timing === 'always' ? 'always' : 'background',
      }
    }

    function readSettingsCookie() {
      try {
        if (typeof document === 'undefined' || typeof document.cookie !== 'string') return { ...DEFAULTS }
        for (const part of document.cookie.split(';')) {
          const index = part.indexOf('=')
          if (index === -1) continue
          if (part.slice(0, index).trim() !== COOKIE_NAME) continue
          const raw = decodeURIComponent(part.slice(index + 1).trim())
          return normalizeSettings(JSON.parse(raw))
        }
      } catch {}
      return { ...DEFAULTS }
    }

    function writeSettingsCookie(value) {
      try {
        if (typeof document === 'undefined') return false
        const encoded = encodeURIComponent(JSON.stringify(value))
        document.cookie = COOKIE_NAME + '=' + encoded + '; Path=/; Max-Age=31536000; SameSite=Lax'
        return true
      } catch {
        return false
      }
    }

    /**
     * Tiny host-free settings form with the same observable shape the settings
     * slot expects. A cookie (not localStorage) survives the desktop host's
     * random loopback port, because cookies ignore the port.
     */
    function createSettingsForm() {
      let value = readSettingsCookie()
      let revision = 0
      let snapshot = {
        status: 'ready',
        value,
        writable: true,
        base: DEFAULTS,
        user: value,
        revision,
      }
      const listeners = new Set()
      return {
        getSnapshot: () => snapshot,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set: (field, next) => {
          if (field === 'timing') {
            if (next !== 'background' && next !== 'always') return Promise.resolve(false)
          } else if (field === 'enabled' || field === 'replyEnabled' || field === 'permissionEnabled') {
            if (typeof next !== 'boolean') return Promise.resolve(false)
          } else {
            return Promise.resolve(false)
          }
          const nextValue = { ...value, [field]: next }
          if (!writeSettingsCookie(nextValue)) return Promise.resolve(false)
          const verified = readSettingsCookie()
          if (verified[field] !== nextValue[field]) return Promise.resolve(false)
          value = verified
          revision += 1
          snapshot = {
            status: 'ready',
            value,
            writable: true,
            base: DEFAULTS,
            user: value,
            revision,
          }
          for (const listener of [...listeners]) listener()
          return Promise.resolve(true)
        },
      }
    }

    function createStatusStore() {
      let snapshot = {
        unread: 0,
        pending: 0,
        badge: 0,
        notificationAvailable: false,
        badgeAvailable: false,
        permission: 'unsupported',
      }
      const listeners = new Set()
      return {
        getSnapshot: () => snapshot,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set: (next) => {
          const prev = snapshot
          if (prev.unread === next.unread
            && prev.pending === next.pending
            && prev.badge === next.badge
            && prev.notificationAvailable === next.notificationAvailable
            && prev.badgeAvailable === next.badgeAvailable
            && prev.permission === next.permission) return
          snapshot = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function BellIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', { d: 'M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z' }),
        h('path', { d: 'M10 19a2.2 2.2 0 0 0 4 0' }),
        props.active
          ? h('circle', { cx: 18, cy: 6, r: 2, fill: 'var(--dsw-alias-state-business-primary)', stroke: 'none' })
          : null,
      )
    }

    function BadgeSettingsSection(props) {
      const t = props.t
      const config = props.useBadgeSettings((snapshot) => snapshot)
      const status = props.useBadgeStatus((snapshot) => snapshot)
      const [busyField, setBusyField] = React.useState(undefined)
      const [testing, setTesting] = React.useState(undefined)
      const [feedback, setFeedback] = React.useState(undefined)

      function update(field, next) {
        if (busyField !== undefined) return
        setBusyField(field)
        setFeedback(undefined)
        let result
        try {
          result = props.setBadgeField(field, next)
        } catch (error) {
          result = Promise.reject(error)
        }
        Promise.resolve(result).then((ok) => {
          if (!ok) setFeedback({ kind: 'error', text: t('saveFailed'), field })
        }, () => {
          setFeedback({ kind: 'error', text: t('saveFailed'), field })
        }).finally(() => { setBusyField(undefined) })
      }

      function runTest(kind) {
        if (testing !== undefined) return
        setTesting(kind)
        setFeedback(undefined)
        Promise.resolve().then(() => props.runTest(kind)).then((result) => {
          if (!result || !result.notified) {
            setFeedback({ kind: 'error', text: t('test.notifyFailed') })
          } else if (!result.badge) {
            setFeedback({ kind: 'ok', text: t('test.sentNoBadge') })
          } else {
            setFeedback({ kind: 'ok', text: t('test.sent') })
          }
        }, () => {
          setFeedback({ kind: 'error', text: t('test.notifyFailed') })
        }).finally(() => { setTesting(undefined) })
      }

      const header = h('div', { className: 'dsh-reply-badge-head' },
        h('h2', null, t('title')),
        h('p', { className: 'dsh-reply-badge-subtitle' }, t('subtitle')),
      )

      if (!config || config.status !== 'ready') {
        const message = config && config.status === 'unavailable' ? t('unavailable') : t('loading')
        return h('div', { className: 'dsh-reply-badge-section' },
          h('style', null, CSS),
          header,
          h('p', { className: 'dsh-reply-badge-note' }, message),
        )
      }

      const value = { ...DEFAULTS, ...(config.value && typeof config.value === 'object' ? config.value : {}) }
      const editable = config.writable === true && typeof props.setBadgeField === 'function'
      const locked = busyField !== undefined || testing !== undefined

      function fieldError(field) {
        if (!feedback || feedback.kind !== 'error' || feedback.field !== field) return null
        return h('div', { className: 'dsh-reply-badge-feedback is-error', role: 'alert' }, feedback.text)
      }

      function switchRow(key, field, checked, masterDependent) {
        const disabled = !editable || locked || (masterDependent && !value.enabled)
        return h('div', { className: 'dsh-reply-badge-row' },
          h('div', { className: 'dsh-reply-badge-row-text' },
            h('div', { className: 'dsh-reply-badge-row-title' }, t(key + '.title')),
            h('div', { className: 'dsh-reply-badge-row-desc' }, t(key + '.description')),
            fieldError(field),
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'dsh-reply-badge-switch',
            'aria-checked': checked,
            'aria-label': t(key + '.title'),
            disabled,
            onClick: () => update(field, !checked),
          }, h('span', { className: 'dsh-reply-badge-knob' })),
        )
      }

      function radio(valueKey, labelKey, disabled) {
        const checked = value.timing === valueKey
        return h('label', { className: 'dsh-reply-badge-radio' + (disabled ? ' is-disabled' : '') },
          h('input', {
            type: 'radio',
            name: 'dsh-reply-badge-timing',
            value: valueKey,
            checked,
            disabled,
            onChange: () => { if (!checked) update('timing', valueKey) },
          }),
          h('span', null, t(labelKey)),
        )
      }

      const timingDisabled = !editable || locked || !value.enabled
      const testDisabled = testing !== undefined
      const notificationState = !status.notificationAvailable
        ? t('cap.unavailable')
        : status.permission === 'granted'
          ? t('cap.available')
          : status.permission === 'denied'
            ? t('cap.denied')
            : status.permission === 'default'
              ? t('cap.notRequested')
              : t('cap.unavailable')

      return h('div', { className: 'dsh-reply-badge-section' },
        h('style', null, CSS),
        header,
        !editable && h('p', { className: 'dsh-reply-badge-note', role: 'status' }, t('readOnly')),
        switchRow('master', 'enabled', value.enabled !== false, false),
        switchRow('reply', 'replyEnabled', value.replyEnabled !== false, true),
        switchRow('permission', 'permissionEnabled', value.permissionEnabled !== false, true),
        h('h3', { className: 'dsh-reply-badge-group-title' }, t('timing.title')),
        h('p', { className: 'dsh-reply-badge-subtitle' }, t('timing.description')),
        h('div', { className: 'dsh-reply-badge-options', role: 'radiogroup', 'aria-label': t('timing.title') },
          radio('background', 'timing.background', timingDisabled),
          radio('always', 'timing.always', timingDisabled),
          fieldError('timing'),
        ),
        h('h3', { className: 'dsh-reply-badge-group-title' }, t('test.title')),
        h('p', { className: 'dsh-reply-badge-subtitle' }, t('test.description')),
        h('div', { className: 'dsh-reply-badge-actions' },
          h('button', {
            type: 'button',
            className: 'dsh-reply-badge-btn',
            disabled: testDisabled,
            onClick: () => runTest('reply'),
          }, testing === 'reply' ? t('test.working') : t('test.reply')),
          h('button', {
            type: 'button',
            className: 'dsh-reply-badge-btn',
            disabled: testDisabled,
            onClick: () => runTest('permission'),
          }, testing === 'permission' ? t('test.working') : t('test.permission')),
        ),
        feedback && !feedback.field && h('div', {
          className: 'dsh-reply-badge-feedback' + (feedback.kind === 'error' ? ' is-error' : ''),
          role: feedback.kind === 'error' ? 'alert' : 'status',
        }, feedback.text),
        h('div', { className: 'dsh-reply-badge-current' },
          h('div', { className: 'dsh-reply-badge-current-title' }, t('current.title')),
          h('div', { className: 'dsh-reply-badge-grid' },
            h('span', null, t('current.unread'), h('b', null, String(status.unread))),
            h('span', null, t('current.pending'), h('b', null, String(status.pending))),
            h('span', null, t('current.badge'), h('b', null, String(status.badge))),
          ),
          h('div', { className: 'dsh-reply-badge-cap' },
            t('cap.notification') + ': ' + notificationState
            + ' · ' + t('cap.badge') + ': ' + (status.badgeAvailable ? t('cap.available') : t('cap.unavailable')),
          ),
          status.notificationAvailable && status.permission === 'denied'
            && h('p', { className: 'dsh-reply-badge-note' }, t('cap.deniedHint')),
        ),
        h('p', { className: 'dsh-reply-badge-note' }, t('note')),
      )
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'reply-badge: dictionaries')

      const t = ctx.locale.bind(NS)
      const form = createSettingsForm()
      const statusStore = createStatusStore()

      let disposed = false
      let settings = { ...DEFAULTS }
      let lastBadgeCount = 0
      let badgeSynced = false
      let windowFocused = false

      const unreadSessions = new Set()
      const pendingSessions = new Set()
      const livePendingSessions = new Set()
      const testEntries = new Map()
      const seenRunning = new Map()
      const lastPending = new Map()
      const notifyState = new Map()
      const ownedNotifications = new Set()

      function readSettings() {
        let snapshot
        try { snapshot = form && typeof form.getSnapshot === 'function' ? form.getSnapshot() : undefined } catch { snapshot = undefined }
        const value = snapshot && snapshot.value && typeof snapshot.value === 'object' ? snapshot.value : {}
        settings = {
          enabled: value.enabled !== false,
          replyEnabled: value.replyEnabled !== false,
          permissionEnabled: value.permissionEnabled !== false,
          timing: value.timing === 'always' ? 'always' : 'background',
        }
      }

      function notificationAvailable() {
        return typeof Notification !== 'undefined'
      }

      function notificationPermission() {
        try {
          if (typeof Notification === 'undefined') return 'unsupported'
          return typeof Notification.permission === 'string' ? Notification.permission : 'unknown'
        } catch { return 'unknown' }
      }

      function maybeRequestNotificationPermission() {
        try {
          if (typeof Notification === 'undefined') return
          if (Notification.permission !== 'default') return
          if (typeof Notification.requestPermission !== 'function') return
          const request = Notification.requestPermission()
          if (request && typeof request.then === 'function') {
            request.then(() => { if (!disposed) refreshBadge() }, () => {})
          }
        } catch {}
      }

      function badgeAvailable() {
        return typeof navigator !== 'undefined'
          && typeof navigator.setAppBadge === 'function'
          && typeof navigator.clearAppBadge === 'function'
      }

      function updateBadge(count) {
        try {
          if (typeof navigator === 'undefined') return
          if (count > 0) {
            if (typeof navigator.setAppBadge === 'function') {
              const result = navigator.setAppBadge(count)
              if (result && typeof result.catch === 'function') result.catch(() => {})
            }
          } else if (typeof navigator.clearAppBadge === 'function') {
            const result = navigator.clearAppBadge()
            if (result && typeof result.catch === 'function') result.catch(() => {})
          }
        } catch {
          // Degrade to notifications only when the Badging API is unavailable or rejected.
        }
      }

      function sessionSnapshot() {
        try { return ctx.sessions.list.getSnapshot() } catch { return undefined }
      }

      function sessionRow(sessionId) {
        const snapshot = sessionSnapshot()
        return snapshot && snapshot.byId ? snapshot.byId[sessionId] : undefined
      }

      function currentSessionId() {
        const snapshot = sessionSnapshot()
        if (!snapshot || !snapshot.byId) return undefined
        for (const id of Object.keys(snapshot.byId)) {
          const row = snapshot.byId[id]
          if (row && ((row.retainedBy && row.retainedBy.mainView) ?? 0) > 0) return row.id ?? id
        }
        return undefined
      }

      function sessionName(sessionId) {
        const row = sessionRow(sessionId)
        const name = row && (row.displayTitle || row.title)
        if (typeof name === 'string' && name.trim() !== '') return clip(name, 48)
        if (row && row.origin === 'subagent') return t('notify.subagentFallback')
        return t('notify.sessionFallback')
      }

      function windowHasFocus() {
        try {
          if (typeof document !== 'undefined') {
            if (document.visibilityState !== 'visible') return false
            if (typeof document.hasFocus === 'function' && document.hasFocus()) return true
          }
        } catch { return windowFocused }
        return windowFocused
      }

      function isForegroundFor(sessionId) {
        try {
          return windowHasFocus() && currentSessionId() === sessionId
        } catch { return false }
      }

      function shouldNotify(kind, sessionId) {
        if (!settings.enabled) return false
        if (kind === 'reply' && !settings.replyEnabled) return false
        if (kind === 'permission' && !settings.permissionEnabled) return false
        return settings.timing === 'always' || !isForegroundFor(sessionId)
      }

      function isMainSession(sessionId) {
        const row = sessionRow(sessionId)
        if (!row) return false
        let address
        try {
          address = typeof ctx.sessions.subagentAddress === 'function'
            ? ctx.sessions.subagentAddress(sessionId)
            : undefined
        } catch { address = undefined }
        if (row.origin === 'subagent' || address !== undefined) {
          // Background subagents are excluded; an explicitly opened subagent
          // session in the main view still counts as user-attended.
          return currentSessionId() === sessionId
        }
        return true
      }

      function showNotification(title, body, onClick) {
        if (disposed) return false
        try {
          if (typeof Notification === 'undefined') return false
          if (Notification.permission === 'denied') return false
          const notification = new Notification(title, { body })
          ownedNotifications.add(notification)
          notification.onclick = () => {
            ownedNotifications.delete(notification)
            if (disposed) return
            try { onClick() } catch (error) {
              console.warn('[reply-badge] notification click handler failed', error)
            }
            try { notification.close() } catch {}
          }
          notification.onclose = () => { ownedNotifications.delete(notification) }
          notification.onerror = () => { ownedNotifications.delete(notification) }
          return true
        } catch (error) {
          console.warn('[reply-badge] could not show notification', error)
          return false
        }
      }

      function closeOwnedNotifications() {
        for (const notification of ownedNotifications) {
          try {
            notification.onclick = null
            notification.onclose = null
            notification.onerror = null
            notification.close()
          } catch {}
        }
        ownedNotifications.clear()
      }

      function focusWindow() {
        try { window.focus() } catch {}
      }

      function openSessionSafely(sessionId) {
        if (sessionId === undefined || sessionId === null) return
        try {
          const row = sessionRow(sessionId)
          let address
          try {
            address = typeof ctx.sessions.subagentAddress === 'function'
              ? ctx.sessions.subagentAddress(sessionId)
              : undefined
          } catch { address = undefined }
          if (!row && address === undefined) return
          ctx.uiWorkspace.openSession(sessionId)
        } catch (error) {
          console.warn('[reply-badge] could not open session', error)
        }
      }

      function sessionAddress(sessionId) {
        try {
          const address = typeof ctx.sessions.subagentAddress === 'function'
            ? ctx.sessions.subagentAddress(sessionId)
            : undefined
          if (address && typeof address === 'object'
            && address.parentSessionId !== undefined && address.childSessionId !== undefined) {
            return {
              kind: 'subagent',
              parentSessionId: address.parentSessionId,
              childSessionId: address.childSessionId,
              mode: address.mode === undefined ? 'unknown' : address.mode,
            }
          }
        } catch {}
        return { kind: 'session', sessionId }
      }

      /**
       * Read the final assistant message for a completed session without
       * activating it. `session.events` is the cold-safe history endpoint; only
       * the last message-aligned page is requested. Content is best-effort and
       * never blocks the fallback notification.
       */
      async function fetchReplyExcerpt(sessionId) {
        try {
          const remoteSession = ctx.remote && ctx.remote.session
          if (!remoteSession || typeof remoteSession.events !== 'function') return ''
          const signal = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
            ? AbortSignal.timeout(3000)
            : undefined
          const result = await remoteSession.events(
            { address: sessionAddress(sessionId), maxMessages: 1 },
            signal,
          )
          if (!result || result.ok !== true) return ''
          const records = result.value && Array.isArray(result.value.records) ? result.value.records : []
          for (let index = records.length - 1; index >= 0; index--) {
            const record = records[index]
            const event = record && record.event
            if (!event || event.type !== 'assistant/message') continue
            const message = event.data && event.data.message
            const content = message && Array.isArray(message.content) ? message.content : []
            const text = content
              .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
              .map((block) => block.text)
              .join(' ')
            // The final assistant step is authoritative; never fall back to an
            // earlier step's text when this one carries no visible text.
            return replyExcerpt(text)
          }
        } catch {}
        return ''
      }

      async function notifyCompletion(sessionId) {
        let excerpt = ''
        try { excerpt = await fetchReplyExcerpt(sessionId) } catch {}
        if (disposed || !shouldNotify('reply', sessionId)) return
        const title = t('notify.appName') + ' · ' + sessionName(sessionId)
        const body = excerpt !== ''
          ? t('notify.replyDone') + ' · ' + excerpt
          : t('notify.replyDone') + ' · ' + t('notify.tapToView')
        showNotification(title, body, () => {
          focusWindow()
          openSessionSafely(sessionId)
          unreadSessions.delete(sessionId)
          refreshBadge()
        })
      }

      function describePending(sessionId, interaction) {
        const name = sessionName(sessionId)
        const kind = interaction && typeof interaction.kind === 'string' ? interaction.kind : ''
        const handle = ' · ' + t('notify.tapToHandle')

        if (kind === 'approval') {
          const tool = typeof interaction.toolName === 'string' ? clip(interaction.toolName, 80) : ''
          let detail = ''
          if (interaction.displayReason !== undefined) {
            try {
              const resolved = ctx.locale.resolveText(interaction.displayReason)
              if (typeof resolved === 'string' && resolved.trim() !== '') detail = clip(resolved, 120)
            } catch {}
          }
          if (detail === '' && typeof interaction.reason === 'string') detail = clip(interaction.reason, 120)
          let body = tool !== '' ? t('notify.toolLabel') + tool : ''
          if (detail !== '') body = body !== '' ? body + ' · ' + detail : detail
          if (body === '') body = t('notify.permissionFallback')
          return {
            title: t('notify.permissionPrefix') + ' · ' + name,
            body: clip(body + handle, 240),
          }
        }

        if (kind === 'question' || kind === 'plan-review') {
          const questions = Array.isArray(interaction.questions) ? interaction.questions : []
          const first = questions[0]
          const question = first && typeof first.question === 'string' ? clip(first.question, 140) : ''
          const isPlan = kind === 'plan-review'
          const body = question !== ''
            ? t(isPlan ? 'notify.planDetail' : 'notify.questionDetail') + question
            : t('notify.questionFallback')
          return {
            title: t(isPlan ? 'notify.planPrefix' : 'notify.questionPrefix') + ' · ' + name,
            body: clip(body + handle, 240),
          }
        }

        return {
          title: t('notify.genericPrefix') + ' · ' + name,
          body: clip(t('notify.permissionFallback') + handle, 240),
        }
      }

      function notifyPending(sessionId, interaction) {
        const described = describePending(sessionId, interaction)
        showNotification(described.title, described.body, () => {
          focusWindow()
          openSessionSafely(sessionId)
          unreadSessions.delete(sessionId)
          refreshBadge()
        })
      }

      function setNotifyState(key, state) {
        notifyState.set(key, state)
        if (notifyState.size > NOTIFY_STATE_LIMIT) {
          const oldest = notifyState.keys().next()
          if (!oldest.done) notifyState.delete(oldest.value)
        }
      }

      function reconcilePending() {
        let snapshot
        try { snapshot = ctx.uiSession.sessionStatus.getSnapshot() } catch { return }
        const enabled = settings.enabled && settings.permissionEnabled
        const present = new Set()
        if (snapshot && typeof snapshot.forEach === 'function') {
          for (const [sessionId, status] of snapshot) {
            const interaction = status && status.pendingInteraction
            if (!interaction || typeof interaction.key !== 'string' || interaction.key === '') {
              pendingSessions.delete(sessionId)
              livePendingSessions.delete(sessionId)
              lastPending.delete(sessionId)
              continue
            }
            present.add(sessionId)
            livePendingSessions.add(sessionId)
            if (enabled) pendingSessions.add(sessionId)
            else pendingSessions.delete(sessionId)

            if (lastPending.get(sessionId) === interaction.key) continue
            lastPending.set(sessionId, interaction.key)
            const notifyKey = sessionId + '\u0000' + interaction.key
            if (notifyState.has(notifyKey)) continue
            if (!enabled) {
              setNotifyState(notifyKey, 'muted')
            } else if (shouldNotify('permission', sessionId)) {
              setNotifyState(notifyKey, 'notified')
              notifyPending(sessionId, interaction)
            } else {
              setNotifyState(notifyKey, 'retry')
            }
          }
        }
        for (const sessionId of [...pendingSessions]) {
          if (!present.has(sessionId)) pendingSessions.delete(sessionId)
        }
        for (const sessionId of [...livePendingSessions]) {
          if (!present.has(sessionId)) livePendingSessions.delete(sessionId)
        }
        for (const sessionId of [...lastPending.keys()]) {
          if (!present.has(sessionId)) lastPending.delete(sessionId)
        }
      }

      function retrySuppressed() {
        if (!settings.enabled || !settings.permissionEnabled || disposed) return
        let snapshot
        try { snapshot = ctx.uiSession.sessionStatus.getSnapshot() } catch { return }
        if (!snapshot || typeof snapshot.forEach !== 'function') return
        for (const [sessionId, status] of snapshot) {
          const interaction = status && status.pendingInteraction
          if (!interaction || typeof interaction.key !== 'string') continue
          const notifyKey = sessionId + '\u0000' + interaction.key
          if (notifyState.get(notifyKey) !== 'retry') continue
          if (!shouldNotify('permission', sessionId)) continue
          setNotifyState(notifyKey, 'notified')
          notifyPending(sessionId, interaction)
        }
      }

      function handleCompletion(sessionId) {
        if (!settings.enabled || !settings.replyEnabled) return
        if (!isMainSession(sessionId)) return
        if (!isForegroundFor(sessionId)) unreadSessions.add(sessionId)
        if (shouldNotify('reply', sessionId)) void notifyCompletion(sessionId)
      }

      function checkViewed() {
        try {
          if (!windowHasFocus()) return false
          const current = currentSessionId()
          if (current === undefined) return false
          return unreadSessions.delete(current)
        } catch { return false }
      }

      function onStatusChange() {
        let snapshot
        try { snapshot = ctx.uiSession.sessionStatus.getSnapshot() } catch { snapshot = undefined }
        const present = new Set()
        if (snapshot && typeof snapshot.forEach === 'function') {
          for (const [sessionId, status] of snapshot) {
            present.add(sessionId)
            if (!status) continue
            const previous = seenRunning.get(sessionId)
            if (status.running === true) {
              seenRunning.set(sessionId, true)
            } else if (status.running === false) {
              if (previous === true) handleCompletion(sessionId)
              seenRunning.set(sessionId, false)
            } else {
              seenRunning.delete(sessionId)
            }
          }
        }
        for (const sessionId of [...seenRunning.keys()]) {
          if (!present.has(sessionId)) seenRunning.delete(sessionId)
        }
        reconcilePending()
        checkViewed()
        refreshBadge()
      }

      function onListChange() {
        const snapshot = sessionSnapshot()
        if (snapshot && snapshot.phase === 'ready' && snapshot.byId) {
          for (const sessionId of [...unreadSessions]) {
            if (!snapshot.byId[sessionId]) unreadSessions.delete(sessionId)
          }
        }
        checkViewed()
        retrySuppressed()
        refreshBadge()
      }

      function onFocusChange() {
        checkViewed()
        retrySuppressed()
        refreshBadge()
      }

      function refreshBadge() {
        const counted = new Set()
        if (settings.enabled && settings.replyEnabled) {
          for (const sessionId of unreadSessions) counted.add(sessionId)
        }
        if (settings.enabled && settings.permissionEnabled) {
          for (const sessionId of pendingSessions) counted.add(sessionId)
        }
        for (const testId of testEntries.keys()) counted.add(testId)
        const count = counted.size
        // Sync once on startup even when the count is zero: a page reload or
        // plugin restart replaces the renderer state without disposing the
        // previous fiber, so a stale OS badge would otherwise stay forever.
        if (!badgeSynced || count !== lastBadgeCount) {
          badgeSynced = true
          lastBadgeCount = count
          updateBadge(count)
        }
        statusStore.set({
          unread: settings.enabled && settings.replyEnabled ? unreadSessions.size : 0,
          pending: livePendingSessions.size,
          badge: count,
          notificationAvailable: notificationAvailable(),
          badgeAvailable: badgeAvailable(),
          permission: notificationPermission(),
        })
      }

      function prune() {
        let changed = false
        const now = Date.now()
        for (const [testId, entry] of testEntries) {
          if (entry.expiresAt <= now) {
            testEntries.delete(testId)
            changed = true
          }
        }
        if (changed) refreshBadge()
      }

      function onSettingsChange() {
        const before = settings
        readSettings()
        if (!settings.enabled) {
          unreadSessions.clear()
          testEntries.clear()
          closeOwnedNotifications()
        } else if (!settings.replyEnabled) {
          unreadSessions.clear()
        }
        if (settings.enabled
          && (settings.replyEnabled || settings.permissionEnabled)
          && (!before.enabled || settings.replyEnabled !== before.replyEnabled || settings.permissionEnabled !== before.permissionEnabled)) {
          maybeRequestNotificationPermission()
        }
        reconcilePending()
        if (settings.enabled && settings.permissionEnabled) retrySuppressed()
        refreshBadge()
      }

      function initialize() {
        readSettings()
        let snapshot
        try { snapshot = ctx.uiSession.sessionStatus.getSnapshot() } catch { snapshot = undefined }
        if (snapshot && typeof snapshot.forEach === 'function') {
          for (const [sessionId, status] of snapshot) {
            if (!status) continue
            if (status.running === true) seenRunning.set(sessionId, true)
            else if (status.running === false) seenRunning.set(sessionId, false)
            if (status.completionUnread === true && settings.enabled && settings.replyEnabled) {
              unreadSessions.add(sessionId)
            }
          }
        }
        reconcilePending()
        checkViewed()
        refreshBadge()
      }

      async function runTest(kind) {
        const testId = 'test:' + kind
        let target
        try { target = currentSessionId() } catch { target = undefined }
        testEntries.set(testId, {
          kind,
          expiresAt: Date.now() + TEST_TTL_MS,
          sessionId: target,
        })
        refreshBadge()

        if (typeof Notification !== 'undefined'
          && Notification.permission === 'default'
          && typeof Notification.requestPermission === 'function') {
          try { await Notification.requestPermission() } catch {}
          refreshBadge()
        }

        const name = target !== undefined ? sessionName(target) : t('notify.testSession')
        const title = kind === 'reply'
          ? t('notify.appName') + ' · ' + name
          : t('notify.permissionPrefix') + ' · ' + name
        const body = kind === 'reply' ? t('notify.testReplyBody') : t('notify.testPermissionBody')
        const notified = showNotification(title, body, () => {
          focusWindow()
          openSessionSafely(target)
          testEntries.delete(testId)
          refreshBadge()
        })
        if (!notified) {
          testEntries.delete(testId)
          refreshBadge()
        }
        return { notified, badge: badgeAvailable() }
      }

      function disposeRuntime() {
        disposed = true
        unreadSessions.clear()
        pendingSessions.clear()
        livePendingSessions.clear()
        testEntries.clear()
        seenRunning.clear()
        lastPending.clear()
        closeOwnedNotifications()
        lastBadgeCount = 0
        badgeSynced = false
        updateBadge(0)
        statusStore.set({
          unread: 0,
          pending: 0,
          badge: 0,
          notificationAvailable: notificationAvailable(),
          badgeAvailable: badgeAvailable(),
          permission: notificationPermission(),
        })
      }

      ctx.effect(() => {
        windowFocused = typeof document !== 'undefined'
          && document.visibilityState === 'visible'
          && (typeof document.hasFocus !== 'function' || document.hasFocus())
        initialize()
        const offSettings = form && typeof form.subscribe === 'function'
          ? form.subscribe(onSettingsChange)
          : () => {}
        const offStatus = ctx.uiSession.sessionStatus.subscribe(onStatusChange)
        const offList = ctx.sessions.list.subscribe(onListChange)
        const onFocus = () => {
          windowFocused = true
          onFocusChange()
        }
        const onBlur = () => {
          windowFocused = false
          onFocusChange()
        }
        const onVisibility = () => {
          windowFocused = typeof document !== 'undefined'
            && document.visibilityState === 'visible'
            && (typeof document.hasFocus !== 'function' || document.hasFocus())
          onFocusChange()
        }
        window.addEventListener('focus', onFocus)
        window.addEventListener('blur', onBlur)
        document.addEventListener('visibilitychange', onVisibility)
        const timer = setInterval(prune, 15_000)
        return () => {
          offSettings()
          offStatus()
          offList()
          window.removeEventListener('focus', onFocus)
          window.removeEventListener('blur', onBlur)
          document.removeEventListener('visibilitychange', onVisibility)
          clearInterval(timer)
          disposeRuntime()
        }
      }, 'reply-badge: runtime')

      ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'reply-badge',
        order: 45,
        label: () => t('nav'),
        locale: NS,
        inject: () => ({
          hooks: {
            badgeSettings: form,
            badgeStatus: statusStore,
          },
          setBadgeField: (field, value) => form.set(field, value),
          runTest: (kind) => runTest(kind),
        }),
      }, BadgeSettingsSection)), 'reply-badge: settings section')

      ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
        name: 'settings.section.icon',
        id: 'reply-badge',
        order: 45,
        label: () => t('nav'),
      }, BellIcon)), 'reply-badge: settings icon')
    }

    return {
      inject: ['sessions', 'uiSession', 'uiWorkspace', 'slots', 'locale', 'remote', 'remote.session'],
      apply,
    }
  },
})
