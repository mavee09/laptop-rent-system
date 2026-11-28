import ResourcePage from '../components/ResourcePage';
export default function Categories() { return <ResourcePage eyebrow="INVENTORY" title="Categories" description="Laptop categories stored in the database." endpoint="/categories" columns={[{ key: 'name', label: 'Category' }, { key: 'description', label: 'Description' }]} />; }
