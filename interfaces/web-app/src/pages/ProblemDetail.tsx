import { pilot } from '../lib/features';
import SignInPrompt from '../components/SignInPrompt';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { problemsApi, votesApi } from '../lib/api';
import { useAuth } from '../store/auth';
import FundingPanel from '../components/FundingPanel';
import BidsPanel from '../components/BidsPanel';

function ProblemDetail() {
  const { id } = useParams();
  const problemId = id!;
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: problem, isLoading } = useQuery({
    queryKey: ['problem', problemId, user?.id],
    enabled: !!user,
    queryFn: () => problemsApi.get(problemId),
  });

  const { data: stats } = useQuery({
    queryKey: ['votes', problemId],
    enabled: !!user,
    queryFn: () => votesApi.getStats(problemId),
  });

  const { data: myVote } = useQuery({
    queryKey: ['myVote', problemId, user?.id],
    queryFn: () => votesApi.getMyVote(user!.id, problemId),
    enabled: !!user,
  });

  const hasUpvoted = myVote?.vote_type === 'upvote';

  const statusChange = useMutation({
    mutationFn: () =>
      problemsApi.setStatus(problemId, problem?.status === 'resolved' ? 'reopened' : 'resolved'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['problem', problemId] });
      qc.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  const vote = useMutation({
    mutationFn: () =>
      hasUpvoted
        ? votesApi.remove(user!.id, problemId)
        : votesApi.cast(user!.id, problemId, 'upvote'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['votes', problemId] });
      qc.invalidateQueries({ queryKey: ['myVote', problemId, user?.id] });
    },
  });

  if (!user) {
    return (
      <div className="detail-page">
        <SignInPrompt>Sign in to see this report</SignInPrompt>
      </div>
    );
  }
  if (isLoading) {
    return <div className="detail-page">Loading…</div>;
  }
  if (!problem) {
    return <div className="detail-page">Problem not found</div>;
  }

  const upvotes = stats?.upvotes ?? problem.upvotes ?? 0;

  return (
    <div className="detail-page">
      <h1>{problem.title}</h1>

      <div className="detail-meta">
        <span>📍 {problem.address || `${problem.latitude}, ${problem.longitude}`}</span>
        <span>•</span>
        <span>🏷️ {problem.category}</span>
        <span>•</span>
        <span className={`status-pill status-${problem.status}`}>
          {problem.status.replace('_', ' ')}
        </span>
      </div>

      <p className="detail-description">{problem.description}</p>

      {problem.media && problem.media.length > 0 && (
        <div className="detail-media">
          {problem.media.map((m) => (
            <img key={m.id} src={m.media_url} alt="Problem" />
          ))}
        </div>
      )}

      {vote.isError && <p className="form-error">Could not update your vote. Try again.</p>}
      {statusChange.isError && (
        <p className="form-error">Could not change the status. Try again.</p>
      )}
      <div className="detail-actions">
        <button
          className={`button ${hasUpvoted ? '' : 'button-secondary'}`}
          disabled={vote.isPending}
          onClick={() => vote.mutate()}
        >
          ⬆️ {hasUpvoted ? 'Upvoted' : 'Upvote'} · {upvotes}
        </button>
        {pilot && problem.user_id === user.id && (
          <button
            type="button"
            className="button"
            disabled={statusChange.isPending}
            onClick={() => statusChange.mutate()}
          >
            {problem.status === 'resolved' ? 'Reopen report' : 'Mark as resolved'}
          </button>
        )}
        <Link to="/map" className="button button-secondary">
          View map
        </Link>
      </div>

      {!pilot && (
        <div className="detail-panels">
          <FundingPanel problemId={problemId} />
          <BidsPanel problemId={problemId} problemStatus={problem.status} />
        </div>
      )}
    </div>
  );
}

export default ProblemDetail;
