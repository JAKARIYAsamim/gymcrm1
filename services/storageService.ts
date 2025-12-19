
import { Member, GymPackage, Transaction, AttendanceRecord, GymSettings } from '../types';

const KEYS = {
  MEMBERS: 'zenith_members',
  PACKAGES: 'zenith_packages',
  TRANSACTIONS: 'zenith_transactions',
  ATTENDANCE: 'zenith_attendance',
  SETTINGS: 'zenith_settings'
};

const INITIAL_PACKAGES: GymPackage[] = [
  { id: 'pkg_1', name: 'Starter Strength', price: 1500, durationMonths: 1, features: ['Gym Access', '1 Intro Session'] },
  { id: 'pkg_2', name: 'Pro Athlete', price: 4000, durationMonths: 3, features: ['24/7 Access', 'Sauna', 'Weekly PT'] },
  { id: 'pkg_3', name: 'Elite Performance', price: 15000, durationMonths: 12, features: ['All Access', 'Nutrition Plan', 'Daily PT'] },
];

const INITIAL_SETTINGS: GymSettings = {
  gymName: 'Zenith GymOS',
  gymLogo: ''
};

const INITIAL_MEMBERS: Member[] = [];
const INITIAL_TRANSACTIONS: Transaction[] = [];
const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

export const storageService = {
  getSettings: (): GymSettings => {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : { ...INITIAL_SETTINGS };
  },

  saveSettings: (settings: GymSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  getPackages: (): GymPackage[] => {
    const data = localStorage.getItem(KEYS.PACKAGES);
    return data ? JSON.parse(data) : [...INITIAL_PACKAGES];
  },
  
  savePackage: (pkg: GymPackage) => {
    const pkgs = storageService.getPackages();
    const existingIndex = pkgs.findIndex(p => p.id === pkg.id);
    if (existingIndex >= 0) {
      pkgs[existingIndex] = pkg;
    } else {
      pkgs.push(pkg);
    }
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(pkgs));
  },

  deletePackage: (id: string) => {
    const pkgs = storageService.getPackages().filter(p => p.id !== id);
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(pkgs));
  },

  getMembers: (): Member[] => {
    const data = localStorage.getItem(KEYS.MEMBERS);
    return data ? JSON.parse(data) : [...INITIAL_MEMBERS];
  },

  saveMember: (member: Member) => {
    const members = storageService.getMembers();
    const existingIndex = members.findIndex(m => m.id === member.id);
    if (existingIndex >= 0) {
      members[existingIndex] = member;
    } else {
      members.push(member);
    }
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
  },

  saveMembers: (newMembers: Member[]) => {
    const members = storageService.getMembers();
    const updatedMembers = [...members];
    newMembers.forEach(newMember => {
      // Robust duplicate checking by ID or SerialNo
      const idx = updatedMembers.findIndex(m => 
        m.id === newMember.id || 
        (m.serialNo && newMember.serialNo && m.serialNo === newMember.serialNo)
      );
      if (idx >= 0) {
        updatedMembers[idx] = { ...updatedMembers[idx], ...newMember };
      } else {
        updatedMembers.push(newMember);
      }
    });
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(updatedMembers));
  },

  deleteMember: (id: string) => {
    const members = storageService.getMembers().filter(m => m.id !== id);
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
  },

  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [...INITIAL_TRANSACTIONS];
  },

  addTransaction: (tx: Transaction) => {
    const txs = storageService.getTransactions();
    txs.unshift(tx); 
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  },

  getAttendance: (): AttendanceRecord[] => {
    const data = localStorage.getItem(KEYS.ATTENDANCE);
    return data ? JSON.parse(data) : [...INITIAL_ATTENDANCE];
  },

  addAttendance: (record: AttendanceRecord) => {
    const records = storageService.getAttendance();
    records.unshift(record); 
    localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(records));
  },

  exportData: () => {
    const data = {
      members: storageService.getMembers(),
      packages: storageService.getPackages(),
      transactions: storageService.getTransactions(),
      attendance: storageService.getAttendance(),
      settings: storageService.getSettings(),
      timestamp: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  },

  loadDemoData: () => {
    const firstNames = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa", "Matthew", "Margaret", "Anthony", "Betty", "Mark", "Sandra", "Steven", "Ashley", "Paul", "Kimberly", "Andrew", "Emily"];
    const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"];
    const professions = ["Software Engineer", "Teacher", "Nurse", "Doctor", "Accountant", "Student", "Designer", "Architect", "Chef", "Personal Trainer", "Lawyer", "Marketing Manager", "Sales Executive", "Entrepreneur", "Civil Servant", "Artist", "Writer", "Data Scientist"];
    const streets = ["Maple", "Oak", "Cedar", "Pine", "Elm", "Washington", "Lake", "Hill"];
    
    const demoMembers: Member[] = [];
    const demoTransactions: Transaction[] = [];
    const demoAttendance: AttendanceRecord[] = [];
    
    const currentPkgs = storageService.getPackages();
    const today = new Date();

    for (let i = 0; i < 35; i++) {
        const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const fullName = `${fName} ${lName}`;
        const pkg = currentPkgs[Math.floor(Math.random() * currentPkgs.length)];
        const joinDate = new Date(today);
        joinDate.setDate(joinDate.getDate() - Math.floor(Math.random() * 365));
        
        const randStatus = Math.random();
        let status: 'active' | 'pending' | 'expired' = 'active';
        if (randStatus < 0.1) status = 'pending';
        else if (randStatus < 0.15) status = 'expired';

        const id = `mem_demo_${Date.now()}_${i}`;
        const serialNo = (1000 + i).toString(); 
        
        const member: Member = {
            id,
            fullName,
            email: `${fName.toLowerCase()}.${lName.toLowerCase()}@example.com`,
            phone: `01${Math.floor(Math.random() * 90000000 + 10000000)}`,
            joinDate: joinDate.toISOString().split('T')[0],
            status,
            packageId: pkg.id,
            serialNo,
            gender: Math.random() > 0.5 ? 'male' : 'female',
            profession: professions[Math.floor(Math.random() * professions.length)],
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff`,
            address: `${Math.floor(Math.random() * 999)} ${streets[Math.floor(Math.random() * streets.length)]} St, City`,
            height: `${150 + Math.floor(Math.random() * 40)} cm`,
            weight: `${50 + Math.floor(Math.random() * 50)} kg`,
            bloodGroup: ['A+', 'O+', 'B+', 'AB+'][Math.floor(Math.random() * 4)],
            dob: new Date(today.getFullYear() - (18 + Math.floor(Math.random() * 30)), 0, 1).toISOString().split('T')[0],
            nationality: 'Bangladeshi'
        };
        demoMembers.push(member);

        if (status !== 'pending') {
            const monthsDiff = (today.getFullYear() - joinDate.getFullYear()) * 12 + (today.getMonth() - joinDate.getMonth());
            const paidMonthsCount = status === 'active' ? Math.max(1, monthsDiff + 1) : Math.max(0, monthsDiff - 1);
            
            for (let m = 0; m < paidMonthsCount; m++) {
                if (Math.random() > 0.3) { 
                    const billingDate = new Date(joinDate);
                    billingDate.setMonth(billingDate.getMonth() + m);
                    const billingMonthStr = `${billingDate.getFullYear()}-${String(billingDate.getMonth() + 1).padStart(2, '0')}`;
                    if (billingDate > new Date(today.getFullYear(), today.getMonth() + 1, 1)) continue;
                    const txDate = new Date(billingDate);
                    txDate.setDate(Math.min(28, Math.max(1, billingDate.getDate() + Math.floor(Math.random() * 5)))); 
                    demoTransactions.push({
                        id: `tx_demo_${id}_${m}`,
                        memberId: id,
                        memberName: fullName,
                        amount: pkg.price,
                        originalAmount: pkg.price,
                        discount: 0,
                        billingMonths: [billingMonthStr],
                        date: txDate.toISOString(),
                        type: 'membership',
                        status: 'paid'
                    });
                }
            }
        }

        if (status === 'active') {
            for (let d = 0; d < 14; d++) {
                if (Math.random() > 0.4) {
                    const attDate = new Date(today);
                    attDate.setDate(attDate.getDate() - d);
                    let hour = 18;
                    const r = Math.random();
                    if (r < 0.3) hour = 7 + Math.floor(Math.random() * 3); 
                    else if (r < 0.8) hour = 17 + Math.floor(Math.random() * 4); 
                    else hour = 12 + Math.floor(Math.random() * 4); 
                    attDate.setHours(hour, Math.floor(Math.random() * 60));
                    demoAttendance.push({
                        id: `att_demo_${id}_${d}`,
                        memberId: id,
                        date: attDate.toISOString().split('T')[0],
                        timestamp: attDate.toISOString(),
                        checkInTime: attDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
                    });
                }
            }
        }
    }

    localStorage.setItem(KEYS.MEMBERS, JSON.stringify([...storageService.getMembers(), ...demoMembers]));
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([...storageService.getTransactions(), ...demoTransactions]));
    localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify([...storageService.getAttendance(), ...demoAttendance]));
  },

  clearAllData: () => {
    localStorage.removeItem(KEYS.MEMBERS);
    localStorage.removeItem(KEYS.TRANSACTIONS);
    localStorage.removeItem(KEYS.ATTENDANCE);
    localStorage.removeItem(KEYS.SETTINGS);
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(INITIAL_PACKAGES));
  }
};
