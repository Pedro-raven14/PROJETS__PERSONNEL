import React, { useEffect, useState } from 'react';
import { Users, ArrowRight, ChevronUp, ChevronDown, Minus, Trophy, Target as TargetIcon } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../../../../config/api';

interface RankingProps {
  rankingType: 'individual' | 'team';
  onRankingTypeChange: (type: 'individual' | 'team') => void;
}

// Types internes pour ce composant
type Student = {
  id: string;
  name: string;
  rank: number;
  uatmCoins: number;
  evolution: 'up' | 'down' | 'stable';
  evolutionValue: number;
  role: string;
  isCurrent?: boolean;
};

type Team = {
  id: string;
  name: string;
  rank: number;
  uatmCoins: number;
  evolution: 'up' | 'down' | 'stable';
  members: number;
  velocity?: number;
  multiplier: number;
  isCurrent?: boolean;
};


const EvolutionIcon: React.FC<{ type: 'up' | 'down' | 'stable'; value: number }> = ({ type, value }) => {
  if (type === 'up') return (
    <div className="flex items-center text-green-600 bg-green-50 px-1.5 py-1 rounded">
      <ChevronUp className="w-3 h-3" />
      <span className="text-xs font-medium ml-1">{value}</span>
    </div>
  );
  if (type === 'down') return (
    <div className="flex items-center text-red-600 bg-red-50 px-1.5 py-1 rounded">
      <ChevronDown className="w-3 h-3" />
      <span className="text-xs font-medium ml-1">{value}</span>
    </div>
  );
  return (
    <div className="flex items-center text-gray-500 bg-gray-50 px-1.5 py-1 rounded">
      <Minus className="w-3 h-3" />
      <span className="text-xs font-medium ml-1">{value}</span>
    </div>
  );
};

const ToggleButton: React.FC<{
  active: 'individual' | 'team';
  onChange: (type: 'individual' | 'team') => void;
}> = ({ active, onChange }) => {
  return (
    <div className="inline-flex bg-gray-50 rounded-lg p-1 border border-gray-200">
      <button
        onClick={() => onChange('individual')}
        className={`flex items-center px-3 py-1.5 text-sm font-medium rounded transition-all duration-200 ${active === 'individual'
          ? 'bg-white text-blue-700 shadow-sm border border-gray-300'
          : 'text-gray-600 hover:text-gray-900'
          }`}
      >
        <Users className="w-3.5 h-3.5 mr-1.5" />
        Individuel
      </button>

      <button
        onClick={() => onChange('team')}
        className={`flex items-center px-3 py-1.5 text-sm font-medium rounded transition-all duration-200 ${active === 'team'
          ? 'bg-white text-blue-700 shadow-sm border border-gray-300'
          : 'text-gray-600 hover:text-gray-900'
          }`}
      >

        Équipe
      </button>
    </div>
  );
};

const RankingSection: React.FC<RankingProps> = ({ rankingType, onRankingTypeChange }) => {
  const [individualData, setIndividualData] = useState<Student[]>([]);
  const [teamData, setTeamData] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    // espaceId=1 : espace de référence du tableau de bord (comme dans la version avec backend)
    axios
      .get(`${API_URL}/ranking/${rankingType}`, { params: { espaceId: 1 } })
      .then(({ data }) => {
        if (cancelled) return;
        if (rankingType === 'individual') setIndividualData(Array.isArray(data) ? data : []);
        else setTeamData(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Impossible de charger le classement.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rankingType]);


  // Données actuelles de l'utilisateur/équipe (sera récupéré de la BD)


  const currentStudent = Array.isArray(individualData)
    ? individualData.find(s => s.isCurrent)
    : undefined;
  const currentTeam = Array.isArray(teamData)
    ? teamData.find(t => t.isCurrent)
    : undefined;

  // États vides / chargement / erreur : le sélecteur reste visible pour changer de vue
  const current = rankingType === 'individual' ? currentStudent : currentTeam;
  if (loading || loadError || !current) {
    const message = loading
      ? "Chargement du classement..."
      : loadError
        ? loadError
        : rankingType === 'individual'
          ? "Aucun classement individuel disponible : vous n'êtes inscrit dans aucune promotion de cet espace."
          : "Aucun classement d'équipe disponible : vous ne faites partie d'aucune équipe.";
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex justify-end mb-4">
          <ToggleButton active={rankingType} onChange={onRankingTypeChange} />
        </div>
        <p role={loadError ? "alert" : "status"} className={`text-center ${loadError ? "text-red-600" : "text-gray-500"}`}>
          {message}
        </p>
      </div>
    );
  }

  // Top 10 individuel (récupéré de la BD)
  const individualRankings = individualData.filter(s => s.rank <= 10)

  // Top 10 équipes (récupéré de la BD)
  const teamRankings = teamData.filter(t => t.rank <= 10);

  // ==================== LOGIQUE ====================

  // Déterminer si l'utilisateur/équipe est dans le top 10
  const isInTop10 = rankingType === 'individual'
    ? (currentStudent?.rank ?? 999) <= 10
    : (currentTeam?.rank ?? 999) <= 10;

  // Récupérer le top 10 selon le type
  const top10Data = rankingType === 'individual' ? individualRankings : teamRankings;

  // Calculer les données à afficher
  let displayData: (Student | Team)[] = [...top10Data];

  if (!isInTop10) {
    // Si hors top 10, ajouter la ligne de l'utilisateur/équipe en dernier
    const currentData = rankingType === 'individual' ? currentStudent : currentTeam;
    if (!isInTop10 && currentData) {
      displayData = [...top10Data, currentData];
    }
  }

  // Calculer combien de points manquent pour entrer dans le top 10
  const getPointsToTop10 = () => {
    if (rankingType === 'individual') {
      if (!currentStudent) return 0;
      if (isInTop10) return 0;
      if (individualRankings.length < 10) return 0;

      const lastInTop10 = individualRankings[9].uatmCoins;
      return lastInTop10 - currentStudent.uatmCoins + 1;
    } else {
      if (!currentTeam) return 0;
      if (isInTop10) return 0;
      if (teamRankings.length < 10) return 0;

      const lastInTop10 = teamRankings[9].uatmCoins;
      return lastInTop10 - currentTeam.uatmCoins + 1;
    }
  };


  const pointsToTop10 = getPointsToTop10();
  const currentData = rankingType === 'individual' ? currentStudent : currentTeam;

  const isTeam = rankingType === 'team';
  const rows = [...displayData].sort((a, b) => a.rank - b.rank);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Classement {rankingType === 'individual' ? 'Individuel' : 'par Équipe'}
        </h2>
        <ToggleButton active={rankingType} onChange={onRankingTypeChange} />
      </div>

      <div>
        {/* Liste plutôt que tableau : la carte est étroite, les noms gardent toute la place restante. */}
        <ol className="divide-y divide-gray-100">
          {rows.map((row) => {
            const isCurrent = row.id === current.id;
            const accent = isTeam ? 'text-purple-700' : 'text-blue-700';
            return (
              <li
                key={row.id}
                aria-current={isCurrent ? 'true' : undefined}
                className={`flex items-center gap-2.5 px-2 py-3 text-sm rounded-lg ${isCurrent ? (isTeam ? 'bg-purple-50' : 'bg-blue-50') : ''}`}
              >
                <span
                  className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${isCurrent
                    ? (isTeam ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white')
                    : 'bg-gray-100 text-gray-700'
                    }`}
                >
                  {row.rank}
                </span>
                <span className={`flex-1 min-w-0 font-medium leading-snug break-words ${isCurrent ? accent : 'text-gray-900'}`}>
                  {row.name}
                </span>
                <span className={`shrink-0 text-right font-bold whitespace-nowrap ${isCurrent ? accent : 'text-gray-900'}`}>
                  {row.uatmCoins} <span className="text-xs font-medium text-gray-500">UC</span>
                  {'multiplier' in row && <span className="block text-xs font-medium text-gray-500">×{row.multiplier}</span>}
                </span>
                <span className="shrink-0">
                  <EvolutionIcon type={row.evolution} value={'evolutionValue' in row ? row.evolutionValue : row.evolution === 'stable' ? 0 : 1} />
                </span>
              </li>
            );
          })}
        </ol>

        {/* Section objectif */}
        <div className="mt-4 p-4 bg-linear-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
          <div className="flex items-center mb-2">
            {isInTop10
              ? <Trophy className="w-4 h-4 text-blue-600 mr-2" />
              : <TargetIcon className="w-4 h-4 text-blue-600 mr-2" />}
            <div className="text-sm font-medium text-blue-900">
              {isInTop10 ? 'Félicitations !' : 'Objectif'}
            </div>
          </div>

          {isInTop10 ? (
            <div className="text-sm text-blue-700">
              Vous êtes dans le <span className="font-semibold">top 10</span> !
              {rankingType === 'individual'
                ? ` Rang #${currentStudent?.rank} avec ${currentStudent?.uatmCoins} UC`
                : ` Rang #${currentTeam?.rank} avec ${currentTeam?.uatmCoins} UC`
              }
            </div>
          ) : (
            <>
              <div className="text-sm text-blue-700">
                Vous êtes actuellement <span className="font-semibold">#{currentData?.rank}</span>
                avec <span className="font-semibold">{currentData?.uatmCoins} UC</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-blue-800">
                <ArrowRight className="inline-block w-4 h-4 mr-1 -mt-0.5" aria-hidden="true" />
                Il vous manque <span className="text-blue-900">{pointsToTop10} UC</span> pour entrer dans le top 10
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RankingSection;