import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="bg-blue-500 p-4 text-white">
      <nav className="container mx-auto flex justify-between">
        <h1 className="text-2xl">Secret Santa</h1>
        <div>
          <Link to="/" className="mr-4">Главная</Link>
          <Link to="/create-group">Создать группу</Link>
        </div>
      </nav>
    </header>
  );
}

export default Header;