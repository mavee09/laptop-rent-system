import ResourcePage from '../components/ResourcePage';
export default function Staff() { return <ResourcePage eyebrow="ADMIN CONTROL" title="Staff" description="Staff records connected to authentication users." endpoint="/staff" columns={[{ key: 'name', label: 'Name' }, { key: 'phone', label: 'Phone' }, { key: 'role', label: 'Role' }]} />; }
