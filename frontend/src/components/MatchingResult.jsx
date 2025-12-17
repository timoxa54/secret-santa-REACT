function MatchingResult({ matches }) {
  if (!matches || matches.length === 0) return <p>Матчинг не выполнен.</p>;

  return (
    <ul>
      {matches.map((match, index) => (
        <li key={index}>
          {match.giver} дарит {match.receiver}
        </li>
      ))}
    </ul>
  );
}

export default MatchingResult;