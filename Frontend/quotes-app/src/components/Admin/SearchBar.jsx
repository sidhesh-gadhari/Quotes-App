import { FiSearch } from 'react-icons/fi';

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="search-box-cms">
      <FiSearch className="search-icon-cms" />
      <input 
        type="text" 
        placeholder="Search quotes..." 
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};

export default SearchBar;