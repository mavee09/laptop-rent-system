import ResourcePage from '../components/ResourcePage';
export default function Reports() { return <ResourcePage eyebrow="INSIGHTS" title="Reports" description="A live view of rental, payment, and inventory data." endpoint="/rentals" columns={[{ key: 'customer', label: 'Customer' }, { key: 'rentalDate', label: 'Rental date' }, { key: 'status', label: 'Status' }]} />; }
