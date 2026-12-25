import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleMarker, MapContainer, Popup, useMap } from 'react-leaflet';
import { useQuery } from '@tanstack/react-query';
import { problemsApi, type Problem } from '../lib/api';
import { useAuth } from '../store/auth';
import { StreetTiles, markerStyle } from '../components/StreetMap';
import SignInPrompt from '../components/SignInPrompt';

function ReportPins({ reports }: { reports: Problem[] }) {
  const map = useMap();
  useEffect(() => {
    if (reports.length) {
      map.fitBounds(
        reports.map((p) => [p.latitude, p.longitude]),
        {
          padding: [40, 60],
          maxZoom: 15,
        }
      );
    }
  }, [map, reports]);
  return reports.map((p) => (
    <CircleMarker
      key={p.id}
      center={[p.latitude, p.longitude]}
      radius={10}
      pathOptions={p.status === 'resolved' ? markerStyle : { ...markerStyle, fillColor: '#b45309' }}
    >
      <Popup>
        <strong>{p.title}</strong>
        <p>
          {p.status.replace(/_/g, ' ')} · {p.description.slice(0, 120)}
        </p>
        <Link to={`/problem/${p.id}`}>
          View report · {p.upvotes ?? 0} {Number(p.upvotes) === 1 ? 'upvote' : 'upvotes'}
        </Link>
      </Popup>
    </CircleMarker>
  ));
}

function Locate() {
  const map = useMap();
  const [error, setError] = useState(false);
  return (
    <button
      type="button"
      className="button button-small map-locate"
      onClick={() => {
        setError(false);
        map.once('locationerror', () => setError(true));
        map.locate({ setView: true, maxZoom: 15 });
      }}
    >
      {error ? 'Location unavailable' : 'Find me'}
    </button>
  );
}

export default function CommunityMap() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['problems', user?.id],
    queryFn: problemsApi.list,
    enabled: !!user,
  });
  return (
    <main className="community-map">
      <MapContainer className="map-container" center={[25, 10]} zoom={2} minZoom={2} worldCopyJump>
        <StreetTiles />
        <Locate />
        {user && data && <ReportPins reports={data} />}
      </MapContainer>
      <section className="map-summary">
        {!user ? (
          <>
            <strong>Community reports</strong>
            <SignInPrompt>Sign in to see reports</SignInPrompt>
          </>
        ) : isLoading ? (
          'Loading reports…'
        ) : isError ? (
          <button className="link-button" onClick={() => refetch()}>
            Couldn’t load reports. Retry
          </button>
        ) : (
          <>
            <strong>{data?.length ? 'Latest reports' : 'No reports yet'}</strong>
            <Link className="button button-small" to="/report">
              Report a problem
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
