(() => {
  const games = [
  {
    "name": "惡魔城",
    "en": "Castlevania",
    "desc": "跟著西蒙闖進古堡，從系列第一作練習跳躍與出招的時機。",
    "cover": "covers/0.png",
    "source": "https://en.wikipedia.org/wiki/Castlevania_(1986_video_game)"
  },
  {
    "name": "惡魔城傳說",
    "en": "Castlevania III: Dracula’s Curse",
    "desc": "跟著特雷弗走上分岔路，試試不同同伴的能力。",
    "cover": "covers/1.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania_III:_Dracula%27s_Curse"
  },
  {
    "name": "超級惡魔城 IV",
    "en": "Super Castlevania IV",
    "desc": "喜歡精準操作？試著讓西蒙往八個方向揮鞭，穿越旋轉的迴廊。",
    "cover": "covers/2.png",
    "source": "https://en.wikipedia.org/wiki/Super_Castlevania_IV"
  },
  {
    "name": "血之輪迴",
    "en": "Castlevania: Rondo of Blood",
    "desc": "沿著里希特的救援路線，找出藏在關卡裡的另一條路。",
    "cover": "covers/3.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Rondo_of_Blood"
  },
  {
    "name": "月下夜想曲",
    "en": "Castlevania: Symphony of the Night",
    "desc": "化身阿魯卡多，取得新能力後，回頭探索原本到不了的地方。",
    "cover": "covers/4.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Symphony_of_the_Night"
  },
  {
    "name": "白夜協奏曲",
    "en": "Castlevania: Harmony of Dissonance",
    "desc": "跟著祖斯特尋找失蹤的好友，試試魔法書與副武器的不同組合。",
    "cover": "covers/5.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Harmony_of_Dissonance"
  },
  {
    "name": "曉月圓舞曲",
    "en": "Castlevania: Aria of Sorrow",
    "desc": "收集怪物的靈魂，搭配出適合自己節奏的能力。",
    "cover": "covers/6.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Aria_of_Sorrow"
  },
  {
    "name": "蒼月十字架",
    "en": "Castlevania: Dawn of Sorrow",
    "desc": "延續蒼真的故事，把收集到的靈魂用在武器合成上。",
    "cover": "covers/7.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Dawn_of_Sorrow"
  },
  {
    "name": "迷宮迴廊",
    "en": "Castlevania: Portrait of Ruin",
    "desc": "在喬納森與夏綠蒂之間切換，搭檔探索畫中的世界。",
    "cover": "covers/8.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Portrait_of_Ruin"
  },
  {
    "name": "被奪走的刻印",
    "en": "Castlevania: Order of Ecclesia",
    "desc": "替夏諾雅搭配不同刻印，從村莊出發挑戰各地的強敵。",
    "cover": "covers/9.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Order_of_Ecclesia"
  },
  {
    "name": "吸血鬼殺手",
    "en": "Castlevania: Bloodlines",
    "desc": "選擇約翰或艾瑞克，走訪歐洲各地，體驗兩種不同的闖關節奏。",
    "cover": "covers/10.jpg",
    "source": "https://en.wikipedia.org/wiki/Castlevania:_Bloodlines"
  }
];
  const panel = document.querySelector('.draw');
  const pick = panel.querySelector('button');
  const stage = panel.querySelector('.draw-stage');
  let last = -1;
  pick.addEventListener('click', () => {
    let index = Math.floor(Math.random() * (games.length - (last < 0 ? 0 : 1)));
    if (last >= 0 && index >= last) index++;
    last = index;
    const game = games[index];
    const image = new Image();
    image.alt = game.name + ' 遊戲封面';
    image.src = game.cover;
    stage.removeAttribute('aria-hidden');
    stage.replaceChildren(image);
    panel.classList.add('drawn');
    panel.querySelector('small').textContent = '你抽中了';
    panel.querySelector('h2').textContent = game.name;
    panel.querySelector('.draw-en').textContent = game.en;
    panel.querySelector('p').textContent = game.desc;
    const source = panel.querySelector('a');
    source.href = game.source;
    source.hidden = false;
    pick.textContent = '再抽一款';
  });
})();
