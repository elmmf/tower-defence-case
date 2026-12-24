// Creative Pack: add a new piece here. id must never change, the decisions are stored by id.
window.ITEMS = [
  { id: 'reels-v2', group: 'Видео', type: 'video', src: 'm/reels_v2.mp4', poster: 'm/reels_v2.jpg', title: 'Reels: серое в цветное', meta: '9:16, 19,5 с, со звуком',
    note: 'Рилс по ТЗ. Подача презентационная, будем дорабатывать.',
    caption: 'Still building your tower defence with grey boxes?\n\nDrop in finished 3D art instead:\n• 6 tower families, 3 levels each\n• 3 animated enemies\n• 3 castle levels and 12 effects\n• Works in Unity and Unreal\n\nTry the free kit first. Link in bio.\n\n#towerdefense #gamedev #indiedev #gameassets #stylized3d' },
  { id: 'ad-wave', group: 'Сценарий рекламы', type: 'plan', title: 'Волна грибов', meta: 'как запись экрана игры, 9:16, около 30 с',
    note: 'По механике из твоего примера. Красная толпа у нас уже есть: это грибы. Вместо героя монеты собирает палец, потому что героя в паке нет.',
    plan: [['0–2 с', 'Без заставки. Вид сверху, дорога изгибается к замку. Бегут три гриба, одна баллиста стреляет. Счётчик монет: 0.', ''],
      ['2–5 с', 'Из грибов сыплются монеты, палец их собирает. Палец жмёт на площадку с цифрой 5, столб света, выросла пушка.', ''],
      ['5–9 с', 'Идут тридцать грибов цепочкой. Пушка сносит их пачками, вся дорога в золоте.', ''],
      ['9–14 с', 'Впереди новой волны голем. От попаданий вспыхивает белым, но идёт. Палец успевает купить огненную башню за 15.', ''],
      ['14–16 с', 'Голем уже у ворот и рассыпается в последнюю секунду. Взрыв монет.', ''],
      ['16–24 с', 'Сотня грибов, слизни и три голема сразу. Палец тратит всё: лёд, молния, башни растут до 3 уровня.', ''],
      ['24–27 с', 'Последний голем поднимает кулаки над воротами. Замах, и кадр замирает.', ''],
      ['27–30 с', 'Замок, логотип и кнопка.', '3D pack for your tower defence. Try it free']],
    more: ['Что берём из примера', ['Бой с первой секунды, на экране нет ни слова.', 'Понятный круг: убил, собрал монеты, купил башню, пришла волна больше.', 'Цена написана прямо на земле: 5, 15, 20, 25. Зритель сам считает, хватит ли.', 'Волны растут резко: 3 моба, потом десятки, потом боссы.', 'Босс дважды доходит почти до ворот и падает в последний момент.', 'Монеты засыпают всю дорогу, и их долго не собирают. Хочется, чтобы собрали.', 'Последняя площадка так и не куплена, хочется доиграть.']] },
  { id: 'carousel-v2', group: 'Карусель', type: 'slides', src: [1, 2, 3, 4, 5, 6, 7].map(n => `m/slide_${n}.webp`), title: 'Карусель: что внутри пака', meta: '7 слайдов, 1080×1350',
    note: 'Листай вбок. Если не нравится один слайд, напиши его номер в комментарии.',
    caption: 'Building a tower defence and stuck on the art?\n\nThis pack covers the whole level:\n• 268 models: towers, castle, enemies and map tiles\n• 6 tower families that change on every level\n• 3 enemies with 15 animations\n• Unity, Unreal and FBX files\n\nNot sure yet? The free kit has 71 models. Link in bio.\n\n#towerdefense #gamedev #indiedev #gameassets #stylized3d' },
  { id: 'post-v2', group: 'Пост', type: 'image', src: 'm/post.webp', title: 'Пост: голем идёт к замку', meta: '1080×1350',
    note: 'Один сильный кадр, цифры ушли в подпись.',
    caption: 'You have the waves and the balance. The art is ready too.\n\n• 268 stylized 3D models\n• 6 tower families, 3 enemies, 3 castle levels\n• Unity 6, Unreal 5.8 and FBX\n\nTest the free kit in your engine today. Link in bio.\n\n#towerdefense #gamedev #indiedev #gameassets #stylized3d' }
];
