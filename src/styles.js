// Base styles injected by both content scripts and the extension popup.

function getBaseStylesCss() {
    return `
        /* SpinKit CSS */
        @keyframes sk-chase {
          100% { transform: rotate(360deg); }
        }

        .sk-chase {
          width: 40px;
          height: 40px;
          position: relative;
          animation: sk-chase 2.0s infinite linear both;
        }

        .sk-chase-dot {
          width: 100%;
          height: 100%;
          position: absolute;
          left: 0;
          top: 0;
          animation: sk-chase 2.0s infinite ease-in-out both;
        }

        .sk-chase-dot:before {
          content: '';
          display: block;
          width: 25%;
          height: 25%;
          background-color: var(--color-primary, #5b6b8c);
          border-radius: 100%;
          animation: sk-chase-dot 2.0s infinite ease-in-out both;
        }

        .sk-chase-dot:nth-child(1) { animation-delay: -1.1s; }
        .sk-chase-dot:nth-child(2) { animation-delay: -1.0s; }
        .sk-chase-dot:nth-child(3) { animation-delay: -0.9s; }
        .sk-chase-dot:nth-child(4) { animation-delay: -0.8s; }
        .sk-chase-dot:nth-child(5) { animation-delay: -0.7s; }
        .sk-chase-dot:nth-child(6) { animation-delay: -0.6s; }

        @keyframes sk-chase-dot {
          80%, 100% {
            transform: rotate(360deg);
          }
        }

        /* Pulse animation */
        @keyframes sk-pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }

        .sk-pulse {
          width: 40px;
          height: 40px;
          background-color: var(--color-primary, #5b6b8c);
          border-radius: 50%;
          animation: sk-pulse 1.5s infinite ease-in-out;
        }

        /* Ripple animation */
        @keyframes sk-ripple {
          0% { transform: scale(0); opacity: 1; }
          100% { transform: scale(1); opacity: 0; }
        }

        .sk-ripple {
          width: 40px;
          height: 40px;
          position: relative;
        }

        .sk-ripple:before,
        .sk-ripple:after {
          content: '';
          position: absolute;
          border: 2px solid var(--color-primary, #5b6b8c);
          border-radius: 50%;
          animation: sk-ripple 1.5s infinite;
        }

        .sk-ripple:after {
          animation-delay: 0.5s;
        }

        /* Rotating block */
        @keyframes sk-rotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .sk-rotate {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(91, 107, 140, 0.3);
          border-top: 3px solid var(--color-primary, #5b6b8c);
          border-radius: 50%;
          animation: sk-rotate 1.2s infinite linear;
        }

        /* Bounce animation */
        @keyframes sk-bounce {
          0%, 80%, 100% { transform: scale(0); }
          10% { transform: scale(1.0); }
          50% { transform: scale(1.0); }
        }

        .sk-bounce {
          width: 40px;
          height: 40px;
          position: relative;
        }

        .sk-bounce:before,
        .sk-bounce:after {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: var(--color-primary, #5b6b8c);
          animation: sk-bounce 1.4s infinite ease-in-out both;
        }

        .sk-bounce:after {
          animation-delay: -0.16s;
        }

        /* Wave animation */
        @keyframes sk-wave {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(14deg); }
          20% { transform: rotate(-8deg); }
          30% { transform: rotate(14deg); }
          40% { transform: rotate(-4deg); }
          50% { transform: rotate(10deg); }
          60% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }

        .sk-wave {
          width: 40px;
          height: 40px;
          position: relative;
        }

        .sk-wave:before,
        .sk-wave:after {
          content: '';
          position: absolute;
          top: 0;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: var(--color-primary, #5b6b8c);
          animation: sk-wave 1.3s infinite ease-in-out;
        }

        .sk-wave:after {
          animation-delay: -0.3s;
        }

        /* Cube grid animation */
        @keyframes sk-cube {
          0%, 70%, 100% { transform: scale3D(1, 1, 1); }
          35% { transform: scale3D(0, 0, 1); }
        }

        .sk-cube-grid {
          width: 40px;
          height: 40px;
        }

        .sk-cube-grid .sk-cube {
          width: 33%;
          height: 33%;
          background-color: var(--color-primary, #5b6b8c);
          float: left;
          animation: sk-cube 1.3s infinite ease-in-out;
        }

        .sk-cube-grid .sk-cube:nth-child(1) { animation-delay: 0.2s; }
        .sk-cube-grid .sk-cube:nth-child(2) { animation-delay: 0.3s; }
        .sk-cube-grid .sk-cube:nth-child(3) { animation-delay: 0.4s; }
        .sk-cube-grid .sk-cube:nth-child(4) { animation-delay: 0.1s; }
        .sk-cube-grid .sk-cube:nth-child(5) { animation-delay: 0.2s; }
        .sk-cube-grid .sk-cube:nth-child(6) { animation-delay: 0.3s; }
        .sk-cube-grid .sk-cube:nth-child(7) { animation-delay: 0.0s; }
        .sk-cube-grid .sk-cube:nth-child(8) { animation-delay: 0.1s; }
        .sk-cube-grid .sk-cube:nth-child(9) { animation-delay: 0.2s; }
        .forummate-quick-btn {
            position: absolute;
            padding: 2px 8px;
            font-size: 12px;
            cursor: pointer;
            border-radius: 4px;
            background-color: var(--color-primary, #5b6b8c);
            color: #fff;
            border: none;
            display: none;
            white-space: nowrap;
            z-index: 10;
            opacity: 0;
            transform: translateY(-50%);
            transition: opacity 0.2s;
        }

        .forummate-post-item:hover .forummate-quick-btn {
            display: block;
            opacity: 1;
        }

        .forummate-quick-btn:hover {
            opacity: 0.9;
        }

        /* 自定义返回顶部按钮 */
        #custom-back-to-top {
            position: fixed;
            z-index: 900;
            width: 48px;
            height: 48px;
            border-radius: 14px; /* 更加圆润的矩形，类似 iOS 风格 */
            background: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(12px) saturate(180%);
            -webkit-backdrop-filter: blur(12px) saturate(180%);
            color: var(--color-primary, #5b6b8c);
            border: 1px solid rgba(255, 255, 255, 0.3);
            cursor: pointer;
            display: none;
            justify-content: center;
            align-items: center;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            opacity: 0;
            transform: translateY(20px);
        }

        #custom-back-to-top.visible {
            display: flex;
            opacity: 1;
            transform: translateY(0);
        }

        #custom-back-to-top:hover {
            background: var(--color-primary, #5b6b8c);
            color: #fff;
            transform: translateY(-4px);
            box-shadow: 0 12px 40px rgba(91, 107, 140, 0.2);
            border-color: transparent;
        }

        #custom-back-to-top svg {
            width: 24px;
            height: 24px;
            transition: transform 0.3s ease;
        }

        #custom-back-to-top:hover svg {
            transform: translateY(-2px);
        }

        #${CONFIG.modalId} {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            z-index: ${MODAL_Z_INDEX_BASE};
            display: flex;
            justify-content: center;
            align-items: center;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s;
        }
        #${CONFIG.modalId}.active {
            opacity: 1;
            pointer-events: auto;
        }
        #${CONFIG.modalId} .modal-content {
            width: min(var(--forummate-modal-width, 80%), calc(100vw - 16px));
            max-width: none;
            height: 92%;
            background: var(--base-100, var(--forummate-dynamic-bg, #fff));
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            position: relative;
        }
        #${CONFIG.modalId} .modal-header {
            padding: 10px 20px;
            border-bottom: 1px solid rgba(0,0,0,0.1);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--base-100, var(--forummate-dynamic-bg, #fff));
        }
        #${CONFIG.modalId}[data-forummate-site="v2ex"] .modal-content,
        #${CONFIG.modalId}[data-forummate-site="v2ex"] .modal-header {
            background: var(--forummate-dynamic-bg, #fff);
        }
        #${CONFIG.modalId}[data-forummate-site="middlefun"] .btn-go-thread,
        #${CONFIG.modalId}[data-forummate-site="v2ex"] .btn-go-thread {
            background-color: #e5e7eb;
            color: #374151;
        }
        #${CONFIG.modalId}[data-forummate-site="middlefun"] .btn-go-thread:hover,
        #${CONFIG.modalId}[data-forummate-site="v2ex"] .btn-go-thread:hover {
            background-color: #d1d5db;
            opacity: 1;
        }
        #${CONFIG.modalId} .modal-title {
            font-weight: bold;
            font-size: 16px;
        }
        #${CONFIG.modalId} .modal-actions {
            display: flex;
            gap: 12px;
            align-items: center;
        }
        #${CONFIG.modalId} .btn-go-thread {
            padding: 6px 16px;
            background-color: var(--color-primary, #5b6b8c);
            color: #fff;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.2s;
        }
        #${CONFIG.modalId} .btn-go-thread:hover {
            opacity: 0.9;
        }
        #${CONFIG.modalId} .btn-close-large {
            padding: 6px 16px;
            background-color: #e5e7eb;
            color: #374151;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            font-weight: bold;
            transition: background 0.2s;
        }
        #${CONFIG.modalId} .btn-close-large:hover {
            background-color: #d1d5db;
        }

        /* Loading placeholder styles */
        .forummate-modal-loading {
            position: absolute;
            top: 60px;
            left: 0;
            right: 0;
            bottom: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--forummate-dynamic-bg);
            z-index: 50;
        }

        .loading-content {
            text-align: center;
            color: var(--color-primary, #5b6b8c);
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .loading-content p {
            margin: 20px 0 0 0;
            font-size: 16px;
            font-weight: 500;
        }

        #${CONFIG.modalId} iframe {
            width: 100%;
            height: 100%;
            border: none;
            background: transparent;
            opacity: 0;
            transition: opacity 0.3s;
        }



        /* Title link visual hint */
        .forummate-title-link-quick-view {
            cursor: pointer !important;
        }

        /* Toast styles */
        .forummate-toast {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10001;
            padding: 12px 20px;
            background: var(--base-100, #fff);
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            border-left: 4px solid var(--color-primary, #5b6b8c);
            font-size: 14px;
            color: var(--color-primary, #5b6b8c);
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            pointer-events: none;
            max-width: 300px;
            word-wrap: break-word;
        }

        .forummate-toast.show {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
        }

        .forummate-toast.success {
            border-left-color: #10b981;
            color: #10b981;
        }

        .forummate-toast.info {
            border-left-color: var(--color-primary, #5b6b8c);
            color: var(--color-primary, #5b6b8c);
        }

        #${CONFIG.settingsButtonId} {
            position: fixed;
            right: 24px;
            bottom: 24px;
            z-index: ${MODAL_Z_INDEX_BASE - 1};
            height: 48px;
            padding: 0 16px;
            border-radius: 16px;
            background: rgba(255, 255, 255, 0.82);
            backdrop-filter: blur(12px) saturate(180%);
            -webkit-backdrop-filter: blur(12px) saturate(180%);
            color: var(--color-primary, #5b6b8c);
            border: 1px solid rgba(255, 255, 255, 0.32);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.25s ease;
        }

        #${CONFIG.settingsButtonId}:hover {
            background: var(--color-primary, #5b6b8c);
            color: #fff;
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(91, 107, 140, 0.2);
            border-color: transparent;
        }

        #${CONFIG.settingsButtonId} svg {
            width: 18px;
            height: 18px;
        }

        #${CONFIG.settingsModalId} {
            position: fixed;
            inset: 0;
            z-index: ${MODAL_Z_INDEX_BASE + 2};
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 16px;
            background: rgba(0, 0, 0, 0.5);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease;
        }

        #${CONFIG.settingsModalId}.active {
            opacity: 1;
            pointer-events: auto;
        }

        #${CONFIG.settingsModalId} .settings-panel {
            width: min(500px, 100%);
            max-height: min(84vh, 820px);
            display: flex;
            flex-direction: column;
            position: relative;
            background: var(--base-100, var(--forummate-dynamic-bg, #fff));
            border-radius: 20px;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }

        #${CONFIG.settingsModalId} .settings-header,
        #${CONFIG.settingsModalId} .settings-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 14px 16px;
            background: var(--base-100, var(--forummate-dynamic-bg, #fff));
        }

        #${CONFIG.settingsModalId}[data-forummate-site="v2ex"] .settings-panel,
        #${CONFIG.settingsModalId}[data-forummate-site="v2ex"] .settings-header,
        #${CONFIG.settingsModalId}[data-forummate-site="v2ex"] .settings-footer {
            background: var(--forummate-dynamic-bg, #fff);
        }
        #${CONFIG.settingsModalId} .settings-header {
            border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        }

        #${CONFIG.settingsModalId} .settings-title {
            font-size: 16px;
            font-weight: 700;
            color: #111827;
        }

        #${CONFIG.settingsModalId} .settings-subtitle {
            margin-top: 2px;
            font-size: 12px;
            color: #6b7280;
        }

        #${CONFIG.settingsModalId} .settings-body {
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            flex: 1;
            min-height: 0;
            overflow-y: auto;
        }

        #${CONFIG.settingsModalId} .settings-intro {
            margin: 0;
            font-size: 12px;
            color: #4b5563;
            line-height: 1.5;
        }

        #${CONFIG.settingsModalId} .settings-actions {
            display: flex;
            gap: 8px;
        }

        #${CONFIG.settingsModalId} .btn-settings-action {
            appearance: none;
            border: 1px solid rgba(0, 0, 0, 0.12);
            background: rgba(255, 255, 255, 0.92);
            color: #334155;
            border-radius: 10px;
            padding: 6px 10px;
            font-size: 12px;
            line-height: 1;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        #${CONFIG.settingsModalId} .btn-settings-action:hover {
            border-color: rgba(0, 0, 0, 0.22);
            background: #fff;
        }

        #${CONFIG.settingsModalId} .settings-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        #${CONFIG.settingsModalId} .settings-group-toggle {
            appearance: none;
            width: 100%;
            border: 1px solid rgba(0, 0, 0, 0.08);
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.78);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 10px 12px;
            cursor: pointer;
            transition: border-color 0.2s ease, background 0.2s ease;
        }

        #${CONFIG.settingsModalId} .settings-group:not(.is-collapsed) .settings-group-toggle {
            border-color: rgba(79, 70, 229, 0.24);
            background: rgba(255, 255, 255, 0.92);
        }

        #${CONFIG.settingsModalId} .settings-group-title {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.02em;
            color: #4f46e5;
            text-align: left;
        }

        #${CONFIG.settingsModalId} .settings-group-chevron {
            color: #64748b;
            font-size: 12px;
            transition: transform 0.2s ease;
        }

        #${CONFIG.settingsModalId} .settings-group.is-collapsed .settings-group-chevron {
            transform: rotate(-90deg);
        }

        #${CONFIG.settingsModalId} .settings-group-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-left: 12px;
            padding: 10px 10px 10px 12px;
            border-left: 2px solid rgba(79, 70, 229, 0.22);
            border-radius: 12px;
            background: linear-gradient(180deg, rgba(79, 70, 229, 0.06), rgba(79, 70, 229, 0.02));
        }

        #${CONFIG.settingsModalId} .settings-group.is-collapsed .settings-group-list {
            display: none;
        }
        #${CONFIG.settingsModalId} .settings-subgroup {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-left: 10px;
            padding-left: 10px;
            border-left: 2px dashed rgba(79, 70, 229, 0.22);
        }
        #${CONFIG.settingsModalId} .settings-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 9px 12px;
            border-radius: 12px;
            border: 1px solid rgba(0, 0, 0, 0.06);
            background: rgba(255, 255, 255, 0.72);
        }
        #${CONFIG.settingsModalId} .settings-item-stack {
            display: flex;
            flex-direction: column;
            gap: 6px;
            padding: 10px 12px;
            border-radius: 12px;
            border: 1px solid rgba(0, 0, 0, 0.06);
            background: rgba(255, 255, 255, 0.72);
        }
        #${CONFIG.settingsModalId} .settings-copy {
            min-width: 0;
            flex: 1;
        }
        #${CONFIG.settingsModalId} .settings-name {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #111827;
        }
        #${CONFIG.settingsModalId} .settings-description {
            display: block;
            margin-top: 2px;
            font-size: 11px;
            line-height: 1.4;
            color: #6b7280;
        }
        #${CONFIG.settingsModalId} .settings-input,
        #${CONFIG.settingsModalId} .settings-textarea {
            width: 100%;
            border: 1px solid rgba(0, 0, 0, 0.12);
            border-radius: 10px;
            padding: 8px 10px;
            font-size: 12px;
            line-height: 1.45;
            color: #111827;
            background: rgba(255, 255, 255, 0.96);
            box-sizing: border-box;
        }
        #${CONFIG.settingsModalId} .settings-input:focus,
        #${CONFIG.settingsModalId} .settings-textarea:focus {
            outline: none;
            border-color: rgba(79, 70, 229, 0.5);
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
        }
        #${CONFIG.settingsModalId} .settings-textarea {
            min-height: 68px;
            resize: vertical;
        }
        #${CONFIG.settingsModalId} .settings-switch {
            position: relative;
            flex-shrink: 0;
            width: 44px;
            height: 26px;
        }
        #${CONFIG.settingsModalId} .settings-switch input {
            position: absolute;
            inset: 0;
            opacity: 0;
            cursor: pointer;
        }
        #${CONFIG.settingsModalId} .settings-slider {
            position: absolute;
            inset: 0;
            border-radius: 999px;
            background: #d1d5db;
            transition: background 0.25s ease;
        }
        #${CONFIG.settingsModalId} .settings-slider::after {
            content: '';
            position: absolute;
            top: 4px;
            left: 4px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #fff;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
            transition: transform 0.25s ease;
        }
        #${CONFIG.settingsModalId} .settings-switch input:checked + .settings-slider {
            background: var(--color-primary, #5b6b8c);
        }
        #${CONFIG.settingsModalId} .settings-switch input:checked + .settings-slider::after {
            transform: translateX(18px);
        }
        #${CONFIG.settingsModalId} .settings-footer {
            border-top: 1px solid rgba(0, 0, 0, 0.08);
            justify-content: space-between;
        }
        #${CONFIG.settingsModalId} .settings-footer-actions {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-left: auto;
        }

        #${CONFIG.settingsModalId} .btn-appreciation-settings,
        #${CONFIG.settingsModalId} .btn-feedback-settings,
        #${CONFIG.settingsModalId} .btn-close-settings {
            border: none;
            border-radius: 9px;
            padding: 6px 12px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        #${CONFIG.settingsModalId} .btn-appreciation-settings,
        #${CONFIG.settingsModalId} .btn-feedback-settings {
            background: rgba(17, 24, 39, 0.06);
            color: #111827;
        }

        #${CONFIG.settingsModalId} .btn-appreciation-settings:hover,
        #${CONFIG.settingsModalId} .btn-feedback-settings:hover {
            background: rgba(17, 24, 39, 0.12);
        }

        #${CONFIG.settingsModalId} .btn-close-settings {
            background: var(--color-primary, #5b6b8c);
            color: #fff;
        }

        #${CONFIG.settingsModalId} .btn-close-settings:hover {
            opacity: 0.92;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-dialog {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(15, 23, 42, 0.38);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s ease;
            z-index: 2;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-dialog.active {
            opacity: 1;
            pointer-events: auto;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-card {
            width: min(100%, 280px);
            padding: 16px;
            border-radius: 18px;
            background: rgba(255, 255, 255, 0.98);
            box-shadow: 0 18px 44px rgba(15, 23, 42, 0.22);
            position: relative;
        }

        #${CONFIG.settingsModalId} .btn-close-appreciation {
            position: absolute;
            top: 8px;
            right: 8px;
            width: 28px;
            height: 28px;
            border: none;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.08);
            color: #475569;
            font-size: 18px;
            line-height: 1;
            cursor: pointer;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-title {
            font-size: 15px;
            font-weight: 700;
            color: #111827;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-subtitle {
            margin-top: 4px;
            font-size: 12px;
            color: #6b7280;
        }

        #${CONFIG.settingsModalId} .settings-appreciation-image {
            display: block;
            width: 100%;
            margin-top: 14px;
            border-radius: 14px;
            box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
        }

        @media (max-width: 640px) {
            #${CONFIG.settingsButtonId} {
                width: 48px;
                padding: 0;
                justify-content: center;
            }

            #${CONFIG.settingsButtonId} .settings-button-label {
                display: none;
            }

            #${CONFIG.settingsModalId} .settings-item {
                align-items: flex-start;
            }
        }
        /* Notifications modal styles */
        #notifications-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            z-index: ${MODAL_Z_INDEX_BASE + 1};
            display: flex;
            justify-content: center;
            align-items: center;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s;
        }
        #notifications-modal.active {
            opacity: 1;
            pointer-events: auto;
        }
        #notifications-modal .modal-content {
            width: 80%;
            max-width: 800px;
            height: 80%;
            background: var(--base-100, var(--forummate-dynamic-bg, #fff));
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            position: relative;
        }
        #notifications-modal .modal-header {
            padding: 10px 20px;
            border-bottom: 1px solid rgba(0,0,0,0.1);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        #notifications-modal .modal-title {
            font-weight: bold;
        }
        #notifications-modal .modal-actions {
            display: flex;
            gap: 10px;
        }
        #notifications-modal .btn-close {
             padding: 4px 12px;
            background-color: #e5e7eb;
            color: #374151;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
        }
        #notifications-modal .btn-back-notifications {
             padding: 4px 12px;
            background-color: var(--color-primary, #5b6b8c);
            color: #fff;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
        }
        #notifications-modal .btn-back-notifications:hover {
            opacity: 0.9;
        }
        #notifications-modal iframe {
            width: 100%;
            height: 100%;
            border: none;
        }
    `;
}

function injectBaseStyles() {
    if (document.getElementById('forummate-base-styles')) return;

    const style = document.createElement('style');
    style.id = 'forummate-base-styles';
    style.textContent = getBaseStylesCss();
    document.head.appendChild(style);
}
