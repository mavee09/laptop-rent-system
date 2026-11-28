import ResourcePage from '../components/ResourcePage';
export default function Rentals() { return <ResourcePage eyebrow="RENTAL ACTIVITY" title="Rentals" description="Current and completed rental records." endpoint="/rentals" columns={[{ key: 'customer', label: 'Customer' }, { key: 'staff', label: 'Staff' }, { key: 'rentalDate', label: 'Rental date' }, { key: 'status', label: 'Status' }]} />; }
