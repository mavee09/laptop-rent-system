import ResourcePage from '../components/ResourcePage';
export default function Payments() { return <ResourcePage eyebrow="FINANCE" title="Payments" description="Payment activity linked to rental records." endpoint="/payments" columns={[{ key: 'rentalId', label: 'Rental' }, { key: 'amount', label: 'Amount' }, { key: 'method', label: 'Method' }, { key: 'status', label: 'Status' }]} />; }
