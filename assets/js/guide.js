(() => {
  'use strict';

  const triggers = document.querySelectorAll('button[data-guide]');
  if (!triggers.length) return;

  const services = [
    {
      value: 'sns',
      name: 'SNS運用',
      goal: 'SNSでお店を知ってほしい',
      question: 'SNSでまず取り組みたいことは？',
      answers: [
        {
          label: '新しいお客様に知ってもらう',
          reason: '届けたい相手がよく使うSNSを選び、投稿のテーマや動画の企画を立てます。お店やサービスを知ってもらう接点を増やせます。'
        },
        {
          label: '投稿を続けて、反応を増やす',
          reason: '今の投稿や反応を見ながら、続けやすい企画と運用ペースを整えます。投稿の制作や公開後の分析もお任せください。'
        }
      ]
    },
    {
      value: 'web',
      name: 'ホームページ制作',
      goal: '問い合わせや予約を増やしたい',
      question: 'ホームページでまず改善したいことは？',
      answers: [
        {
          label: '事業や商品の情報をわかりやすく届ける',
          reason: 'サービスや料金、実績など、初めての方が知りたい情報を整理し、スマートフォンでも探しやすいホームページにまとめます。'
        },
        {
          label: 'サイトを見た人の相談や予約を増やす',
          reason: '今のサイトと問い合わせまでの流れを確認し、予約や相談への案内を見つけやすくします。必要に応じて専用ページも制作できます。'
        }
      ]
    },
    {
      value: 'dev',
      name: 'システム・アプリ開発',
      goal: '手作業を減らすアプリをつくりたい',
      question: 'どんな仕組みがあると助かりますか？',
      answers: [
        {
          label: '社内の転記や集計、連絡の手間を減らす',
          reason: '今の業務手順を確認し、二重入力や集計など負担が大きい工程から自動化を検討します。既存のデータやツールとの連携もご相談いただけます。'
        },
        {
          label: 'お客様やスタッフが使うアプリをつくる',
          reason: '利用する人と使う場面を整理し、必要な機能を絞って試作します。触って確かめながら、実際の使い方に合う形に進められます。'
        }
      ]
    },
    {
      value: 'ai-academy',
      name: '生成AI研修',
      goal: '仕事で生成AIを使いたい',
      question: '生成AIをどこから始めたいですか？',
      answers: [
        {
          label: 'まずは基本操作と安全な使い方を学ぶ',
          reason: 'Claudeなどを実際に使いながら、指示の出し方や入力データの扱いを学びます。文章作成や情報整理など身近な業務から始められます。'
        },
        {
          label: 'チームの普段の業務で使いこなす',
          reason: 'チームの業務を題材に、どこでAIを使うと時間を減らせるかを見極めます。実例と共通ルールを持ち帰り、研修後の仕事で試せます。'
        }
      ]
    }
  ];

  const dialog = document.createElement('dialog');
  dialog.id = 'consult-guide';
  dialog.className = 'consult-guide';
  dialog.setAttribute('aria-labelledby', 'consult-guide-label');
  dialog.innerHTML = `
    <div class="consult-guide-top">
      <p id="consult-guide-label">相談診断</p>
      <button class="consult-guide-close" type="button" aria-label="診断を閉じる">×</button>
    </div>
    <p class="consult-guide-step">質問 <span></span></p>
    <h3 class="consult-guide-heading" tabindex="-1"></h3>
    <div class="consult-guide-choices"></div>
    <p class="consult-guide-reason" hidden></p>
    <div class="consult-guide-actions">
      <button class="consult-guide-back" type="button" hidden>← 戻る</button>
      <button class="consult-guide-contact" type="button" hidden>この内容で相談する<span aria-hidden="true"> ↗</span></button>
    </div>
  `;
  document.body.append(dialog);

  const step = dialog.querySelector('.consult-guide-step');
  const heading = dialog.querySelector('.consult-guide-heading');
  const choices = dialog.querySelector('.consult-guide-choices');
  const reason = dialog.querySelector('.consult-guide-reason');
  const back = dialog.querySelector('.consult-guide-back');
  const consult = dialog.querySelector('.consult-guide-contact');
  const actions = dialog.querySelector('.consult-guide-actions');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = [];
  let opener = null;
  let service = null;
  let answer = null;

  function cancelMotion() {
    animations.forEach(animation => animation.cancel());
    animations.length = 0;
  }
  reducedMotion.addEventListener('change', cancelMotion);

  function enterStep(previousTop, returning) {
    if (reducedMotion.matches || !dialog.animate) return;
    const easing = 'cubic-bezier(.18,.74,.25,1)';
    const opening = previousTop === null;
    // A shorter question recentres the dialog. Keep its top edge moving smoothly.
    const offset = opening ? 0 : previousTop - dialog.getBoundingClientRect().top;
    const start = opening
      ? { transform: 'translateY(16px) scale(.975)', opacity: 0 }
      : { transform: 'translateY(' + offset + 'px)', opacity: 1 };
    animations.push(dialog.animate([start, { transform: 'none', opacity: 1 }], {
      duration: opening ? 300 : 225, easing
    }));
    const items = answer ? [heading, reason, actions] : [step, heading, ...choices.children];
    const shift = opening || answer ? 'translateY(10px)' : 'translateX(' + (returning ? -12 : 12) + 'px)';
    items.forEach((item, index) => {
      animations.push(item.animate([
        { opacity: 0, transform: shift },
        { opacity: 1, transform: 'none' }
      ], { duration: 235, delay: index * 30, easing, fill: 'backwards' }));
    });
  }

  function choiceButton(label, choose) {
    const button = document.createElement('button');
    button.className = 'consult-guide-choice';
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', choose);
    return button;
  }

  function render(returning = false) {
    const previousTop = dialog.open ? dialog.getBoundingClientRect().top : null;
    cancelMotion();
    step.hidden = Boolean(answer);
    step.firstElementChild.textContent = service ? '2 / 2' : '1 / 2';
    heading.textContent = answer ? service.name : service?.question ?? '今、やりたいことは？';
    choices.replaceChildren();
    reason.hidden = !answer;
    reason.textContent = answer?.reason ?? '';
    back.hidden = !service;
    consult.hidden = !answer;

    if (!service) {
      choices.append(...services.map(option => choiceButton(option.goal, () => {
        service = option;
        render();
      })));
    } else if (!answer) {
      choices.append(...service.answers.map(option => choiceButton(option.label, () => {
        answer = option;
        render();
      })));
    }

    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    heading.focus({ preventScroll: true });
    enterStep(previousTop, returning);
  }

  for (const trigger of triggers) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.addEventListener('click', () => {
      if (dialog.open) return;
      opener = trigger;
      service = null;
      answer = null;
      render();
    });
  }

  dialog.querySelector('.consult-guide-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    cancelMotion();
    opener?.focus({ preventScroll: true });
    opener = null;
  });

  back.addEventListener('click', () => {
    if (answer) answer = null;
    else service = null;
    render(true);
  });

  consult.addEventListener('click', () => {
    const select = document.getElementById('service');
    if (select && [...select.options].some(option => option.value === service.value)) {
      select.value = service.value;
    }
    opener = null;
    dialog.close();
    if (location.hash !== '#contact') location.hash = '#contact';
    else select?.focus();
  });
})();
