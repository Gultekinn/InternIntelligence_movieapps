type Series = {name: string; first_air_date?: string};
function asTitle<T extends Series>(show: T) {
  return {...show, title:show.name, release_date:show.first_air_date, tv:true};
}

type SeriesResponse = Series & {
  results?: Series[];
  recommendations?: {results: Series[]};
};

export function normalizeSeries(data: SeriesResponse) {
  if (data.results) return {...data, results:data.results.map(asTitle)};
  const show = asTitle(data);
  return {...show, recommendations: {results:data.recommendations?.results.map(asTitle) ?? []}};
}

