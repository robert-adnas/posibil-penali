import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getPartyToken } from '../utils/partyColors';
import { nameToSlug } from '../utils/slug';
import { formatYears } from '../utils/constants';

const VISIBLE_PARTY_COUNT = 8;

export function PartyRanking({ data, scopeSearch = '' }) {
  const rankings = useMemo(() => {
    const partyStats = {};

    data.forEach((politician) => {
      if (!partyStats[politician.party]) {
        partyStats[politician.party] = { total: 0, convicted: 0, years: 0 };
      }

      partyStats[politician.party].total += 1;

      if (politician.status === 'convicted') {
        partyStats[politician.party].convicted += 1;
        partyStats[politician.party].years += politician.sentence_years || 0;
      }
    });

    return Object.entries(partyStats)
      .sort((a, b) => {
        if (a[0] === 'Independent') return 1;
        if (b[0] === 'Independent') return -1;
        return b[1].total - a[1].total;
      })
      .map(([party, stats]) => ({ party, ...stats }));
  }, [data]);

  const maxTotal = Math.max(...rankings.map((ranking) => ranking.total), 1);
  const hasMixedStatuses = data.some((politician) => politician.status !== 'convicted');

  const rankingItems = rankings.map((ranking, index) => {
    const width = (ranking.total / maxTotal) * 100;
    const showConvictedSubstat = hasMixedStatuses && ranking.convicted > 0;

    return (
      <Link
        key={ranking.party}
        to={`/partid/${nameToSlug(ranking.party)}${scopeSearch}`}
        className="party-ranking-item party-ranking-item--link"
        data-party-token={getPartyToken(ranking.party)}
      >
        <div className="party-ranking-header">
          <div className="party-ranking-name-group">
            <span className="party-ranking-index">{index + 1}.</span>
            <span className="party-ranking-dot" />
            <span className="party-ranking-name">{ranking.party}</span>
          </div>

          <span className="party-ranking-total">{ranking.total}</span>
        </div>

        <div className="party-ranking-bar-wrap">
          <svg className="party-ranking-bar" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">
            <rect className="party-ranking-bar-track" x="0" y="0" width="100" height="4" />
            <rect className="party-ranking-bar-fill" x="0" y="0" width={width} height="4" />
          </svg>

          {(showConvictedSubstat || ranking.years > 0) && (
            <div className="party-ranking-substats">
              {showConvictedSubstat && (
                <span className="party-ranking-substat">{ranking.convicted} condamnări definitive</span>
              )}

              {ranking.years > 0 && (
                <span className="party-ranking-substat party-ranking-substat--tabular">
                  {formatYears(ranking.years)}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
    );
  });

  return (
    <div className="party-ranking">
      <h2 className="party-ranking-title">Distribuție pe partide</h2>

      {hasMixedStatuses && (
        <p className="party-ranking-note">
          Totalul include toate statusurile juridice, nu exclusiv condamnările definitive.
        </p>
      )}

      <div className="party-ranking-list">
        {rankingItems.slice(0, VISIBLE_PARTY_COUNT)}
      </div>

      {rankingItems.length > VISIBLE_PARTY_COUNT && (
        <details className="party-ranking-details">
          <summary className="party-ranking-toggle">
            <span className="party-ranking-toggle-collapsed">
              Vezi toate partidele <span className="party-ranking-toggle-count">({rankingItems.length})</span>
            </span>
            <span className="party-ranking-toggle-expanded">Restrânge lista</span>
            <svg className="party-ranking-toggle-icon" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m3 5 4 4 4-4" />
            </svg>
          </summary>

          <div className="party-ranking-list">
            {rankingItems.slice(VISIBLE_PARTY_COUNT)}
          </div>
        </details>
      )}
    </div>
  );
}
