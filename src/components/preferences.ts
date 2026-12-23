// Local nearest-neighbour classifier. Each example is a labelled phrase.
// Character trigrams allow spelling variations and Azerbaijani suffixes.
const examples: [number, number, string, string][] = [
  [35,35,"Comedy","komediya|komik|gülməli|gülmək|güldürən|əyləncəli|kefimi aç|funny|laugh|comedy|comedies|cheer me up|feel good|komedi|komedisi|komik|eglenceli|комедия|комедии|смешной|смешная|посмеяться|веселый"],
  [878,10765,"Sci-fi","elmi fantastika|fantastik|kosmos|kainat|gələcək|zaman səyahəti|robot|space|sci fi|science fiction|time travel|alien|dystopian|bilim kurgu|uzay|фантастика|космос|фантастический"],
  [9648,9648,"Mystery","sirli|sirr|müəmma|detektiv|gözlənilməz|beyin yandıran|mind bending|mystery|mysteries|detective|plot twist|unexpected|gizem|gizemli|polisiye|детектив|детективный|тайна|загадка"],
  [53,9648,"Thriller","triller|psixoloji|gərgin|həyəcanlı|thriller|psychological|suspense|tense|gerilim|psikolojik|триллер|психологический"],
  [28,10759,"Action","döyüş|aksiyon|macəra|adrenalin|action|adventure|fighting|superhero|aksiyon|macera|боевик|приключения"],
  [10749,18,"Romance","romantik|sevgi|məhəbbət|romantic|romance|love story|date night|ask|romantik|романтика|романтический|любовь"],
  [18,18,"Drama","drama|dram|ağlamaq|kədərli|duyğusal|emosional|emotional|sad|cry|heartbreaking|duygusal|драма|грустный"],
  [80,80,"Crime","kriminal|cinayət|mafiya|oğurluq|crime|mafia|gangster|heist|murder|suc|криминал|мафия"],
  [27,0,"Horror","qorxu|qorxulu|dəhşət|vahiməli|horror|scary|terrifying|creepy|korku|korkunc|ужасы|ужасов|страшный"],
  [10751,10751,"Family","ailə|ailəmlə|uşaq|uşaqlarla|family|children|kids|aile|семейная|семейный|детский"],
  [16,16,"Animation","animasiya|cizgi|animation|animated|anime|cartoon|animasyon|мультфильм|аниме"],
  [99,99,"Documentary","sənədli|documentary|documentaries|belgesel|документальный"],
  [14,10765,"Fantasy","fantaziya|sehrli|nağıl|fantasy|magical|magic|dragon|fantastik|фэнтези"]
];

function clean(text:string) {
  return text.toLowerCase().replace(/[əı]/g, c => c === "ə" ? "e" : "i")
    .normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-zа-я0-9+.]+/g," ").trim();
}

function grams(text:string) {
  const padded = " "+text+" ";
  return new Set(Array.from({length:text.length}, (_,i) => padded.slice(i,i+3)));
}

const training = examples.flatMap(([movie,tv,label,phrases]) =>
  phrases.split("|").map(phrase => ({movie,tv,label,features:grams(clean(phrase))})));

function classify(phrase:string) {
  const features = grams(phrase);
  let best = 0.66;
  let result;
  for (const sample of training) {
    let overlap = 0;
    for (const g of features) if (sample.features.has(g)) overlap++;
    const similarity = 2*overlap/(features.size+sample.features.size);
    if (similarity > best) {
      best = similarity;
      result = sample;
    }
  }
  return result;
}

export function interpret(input:string, defaultTV:boolean) {
  const text = clean(input).replace(/\.(?!\d)/g," ");
  const tv = /сериал|\bdizi\w*|\b(serial\w*|series|shows?|tv)\b/.test(text) ? true :
    /фильм|кино|\b(film\w*|movies?)\b/.test(text) ? false : defaultTV;
  const args: Record<string,string> = {"vote_count.gte":"30", sort_by:"vote_average.desc"};
  const labels = [tv ? "TV series" : "Movies"];
  const include = new Map<number,string>();
  const exclude = new Set<number>();
  const words = text.split(/\s+/);
  for (let i=0; i<words.length; i++) {
    const match = classify(words[i]) || classify(words.slice(i,i+2).join(" "));
    if (!match) continue;
    const id = tv ? match.tv : match.movie;
    if (!id) continue;
    const name = tv && id === 9648 ? "Mystery" : tv && id === 18 ? "Drama" : match.label;
    if (/^(no|not|without|avoid|except|без|не)$/.test(words[i-1]) || /^(olmasin|yox|deyil)$/.test(words[i+1])) {
      exclude.add(id);
      include.delete(id);
      labels.push("No "+name);
    } else if (!exclude.has(id)) include.set(id,name);
  }
  if (include.size) args.with_genres = [...include.keys()].join(",");
  if (exclude.size) args.without_genres = [...exclude].join(",");
  labels.push(...include.values());
  const year = text.match(/\b(19\d{2}|20\d{2})\b/)?.[1];
  if (year) {
    const after = /after|sonra|since|после/.test(text);
    const date = tv ? "first_air_date" : "primary_release_date";
    if (after) args[date+".gte"] = (Number(year)+(/since/.test(text) ? 0 : 1))+"-01-01";
    else args[tv ? "first_air_date_year" : "primary_release_year"] = year;
    labels.push(after ? (/since/.test(text) ? "Since " : "After ")+year : year);
  }
  const rating = text.match(/\b([1-9](?:\.\d)?)\s*\+/)?.[1] ||
    text.match(/(?:рейтинг[а-я]*|puan|rating|reytinq\w*|rated)\s+([1-9](?:\.\d)?)\b/)?.[1];
  if (rating) { args["vote_average.gte"] = rating; labels.push("★ "+rating+"+"); }
  const time = text.match(/\b(\d{1,3})\s*(час|мин|dak|saat|hours?|hrs?|h\b|deq|min)/);
  if (time) {
    const minutes = Number(time[1]) * (/^(час|saat|h)/.test(time[2]) ? 60 : 1);
    const max = minutes - (/under|less than|до |короче|kisa|qisa|az\b/.test(text) ? 1 : 0);
    if (max > 0) {
      args["with_runtime.gte"] = "1";
      args["with_runtime.lte"] = String(max);
      labels.push((tv ? "Episode " : "")+"≤ "+max+" min");
    }
  }
  return {tv,args,labels};
}
