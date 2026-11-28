export const laptopImages = {
  Apple: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85',
  Dell: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=85',
  Lenovo: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=85',
  HP: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85',
  ASUS: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=85',
  Acer: 'https://images.unsplash.com/photo-1484788984921-03950022c9ef?auto=format&fit=crop&w=900&q=85',
};

export const sampleLaptops = [
  { id: 'demo-13', brand: 'ASUS', model: 'VivoBook 15', category: 'Everyday', specs: 'Core i5 · 8GB RAM · 512GB SSD', serialNumber: 'ECO-VBK-001', dailyRate: 19, status: 'available' },
  { id: 'demo-14', brand: 'ASUS', model: 'VivoBook S 14', category: 'Ultrabook', specs: 'Core Ultra 7 · 16GB RAM · 1TB SSD', serialNumber: 'ECO-VBK-002', dailyRate: 25, status: 'available' },
  { id: 'demo-15', brand: 'ASUS', model: 'VivoBook Pro 16', category: 'Creator', specs: 'Ryzen 7 · 16GB RAM · 1TB SSD', serialNumber: 'ECO-VBK-003', dailyRate: 31, status: 'maintenance' },
  { id: 'demo-1', brand: 'Apple', model: 'MacBook Air M2', category: 'Ultrabook', specs: '13-inch · 8GB RAM · 256GB SSD', serialNumber: 'ECO-APL-001', dailyRate: 24, status: 'available' },
  { id: 'demo-2', brand: 'Apple', model: 'MacBook Pro 14', category: 'Creator', specs: 'M3 Pro · 18GB RAM · 512GB SSD', serialNumber: 'ECO-APL-002', dailyRate: 38, status: 'available' },
  { id: 'demo-3', brand: 'Dell', model: 'XPS 15', category: 'Professional', specs: 'Core i7 · 16GB RAM · 512GB SSD', serialNumber: 'ECO-DLL-001', dailyRate: 30, status: 'available' },
  { id: 'demo-4', brand: 'Dell', model: 'Latitude 5440', category: 'Business', specs: 'Core i5 · 16GB RAM · 256GB SSD', serialNumber: 'ECO-DLL-002', dailyRate: 20, status: 'maintenance' },
  { id: 'demo-5', brand: 'Lenovo', model: 'ThinkPad X1 Carbon', category: 'Business', specs: 'Core i7 · 16GB RAM · 512GB SSD', serialNumber: 'ECO-LNV-001', dailyRate: 27, status: 'available' },
  { id: 'demo-6', brand: 'Lenovo', model: 'IdeaPad 5', category: 'Everyday', specs: 'Ryzen 5 · 8GB RAM · 512GB SSD', serialNumber: 'ECO-LNV-002', dailyRate: 18, status: 'rented' },
  { id: 'demo-7', brand: 'HP', model: 'Spectre x360', category: 'Convertible', specs: 'Core i7 · 16GB RAM · 1TB SSD', serialNumber: 'ECO-HP-001', dailyRate: 29, status: 'available' },
  { id: 'demo-8', brand: 'HP', model: 'EliteBook 840', category: 'Business', specs: 'Core i5 · 16GB RAM · 512GB SSD', serialNumber: 'ECO-HP-002', dailyRate: 22, status: 'available' },
  { id: 'demo-9', brand: 'ASUS', model: 'ROG Zephyrus G14', category: 'Gaming', specs: 'Ryzen 9 · 32GB RAM · 1TB SSD', serialNumber: 'ECO-ASU-001', dailyRate: 35, status: 'available' },
  { id: 'demo-10', brand: 'ASUS', model: 'ZenBook 14', category: 'Ultrabook', specs: 'Core i7 · 16GB RAM · 512GB SSD', serialNumber: 'ECO-ASU-002', dailyRate: 25, status: 'maintenance' },
  { id: 'demo-11', brand: 'Acer', model: 'Swift Go 14', category: 'Everyday', specs: 'Core Ultra 5 · 16GB RAM · 512GB SSD', serialNumber: 'ECO-ACR-001', dailyRate: 21, status: 'available' },
  { id: 'demo-12', brand: 'Acer', model: 'Aspire 5', category: 'Everyday', specs: 'Core i5 · 8GB RAM · 512GB SSD', serialNumber: 'ECO-ACR-002', dailyRate: 16, status: 'available' },
];

export function withLaptopImage(laptop) {
  return { ...laptop, image: laptop.image || laptopImages[laptop.brand] || laptopImages.Dell };
}
