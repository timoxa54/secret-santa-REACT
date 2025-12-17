function GroupList({ groups, onDelete }) {
  return (
    <ul>
      {groups.map((group) => (
        <li key={group.id} className="mb-2">
          <a href={`/group/${group.id}`}>{group.name} ({group.participants.length} участников)</a>
          <button onClick={() => onDelete(group.id)} className="ml-2 bg-red-500">Удалить</button>
        </li>
      ))}
    </ul>
  );
}

export default GroupList;