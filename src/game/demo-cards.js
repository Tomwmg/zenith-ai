// Fictional independent skill domains only. No profile, evidence or save access.
window.demoCards = function demoCards() {
  const scoring = window.Standing29;
  function project(name, ranks) {
    const skills = Object.entries(ranks).map(([series, rank]) =>
      ({lane:'S', series, rank, points:scoring.skill(rank)}));
    return {name, ranks, power:scoring.display(scoring.project(skills))};
  }
  const pitch = project('雷小米', {产品策划:6, 公众演讲:5});
  const song = project('周董董', {作曲:6, 演唱:6});
  const upgraded = project(pitch.name, {...pitch.ranks, 公众演讲:6});
  const gap = scoring.round(song.power - pitch.power);
  return {pitch, song, upgraded, gap, tied:upgraded.power===song.power};
};
