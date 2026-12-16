/**
 * States and union territories of India. The form's State dropdown and the server's state check
 * both use `stateNames`.
 *
 * The `cities` here are NOT what the form shows: they are the preferred spellings (Chandrapur,
 * not GeoNames' older "Chanda") that scripts/build-cities.mjs merges into the full city list in
 * cities.json. Edit this list to correct or add a spelling, then re-run that script.
 */
export interface StateEntry {
  name: string;
  cities: readonly string[];
}

export const indianStates: readonly StateEntry[] = [
  { name: "Andaman and Nicobar Islands", cities: ["Port Blair", "Diglipur", "Mayabunder", "Car Nicobar"] },
  { name: "Andhra Pradesh", cities: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kurnool", "Rajahmundry", "Kakinada", "Kadapa", "Anantapur", "Amaravati"] },
  { name: "Arunachal Pradesh", cities: ["Itanagar", "Naharlagun", "Pasighat", "Tawang", "Ziro", "Bomdila"] },
  { name: "Assam", cities: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur", "Bongaigaon"] },
  { name: "Bihar", cities: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Arrah", "Begusarai", "Katihar"] },
  { name: "Chandigarh", cities: ["Chandigarh"] },
  { name: "Chhattisgarh", cities: ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg", "Rajnandgaon", "Jagdalpur", "Raigarh"] },
  { name: "Dadra and Nagar Haveli and Daman and Diu", cities: ["Daman", "Diu", "Silvassa"] },
  { name: "Delhi", cities: ["New Delhi", "Delhi", "Dwarka", "Rohini", "Saket", "Karol Bagh"] },
  { name: "Goa", cities: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda", "Calangute"] },
  { name: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar", "Junagadh", "Anand", "Bharuch", "Morbi"] },
  { name: "Haryana", cities: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Hisar", "Rohtak", "Sonipat", "Panchkula", "Yamunanagar"] },
  { name: "Himachal Pradesh", cities: ["Shimla", "Dharamshala", "Manali", "Solan", "Mandi", "Kullu", "Baddi"] },
  { name: "Jammu and Kashmir", cities: ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur", "Kathua"] },
  { name: "Jharkhand", cities: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro Steel City", "Hazaribagh", "Deoghar", "Giridih"] },
  { name: "Karnataka", cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Dharwad", "Belagavi", "Kalaburagi", "Ballari", "Shivamogga", "Tumakuru", "Udupi"] },
  { name: "Kerala", cities: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Alappuzha", "Palakkad", "Kottayam", "Malappuram"] },
  { name: "Ladakh", cities: ["Leh", "Kargil"] },
  { name: "Lakshadweep", cities: ["Kavaratti", "Agatti", "Minicoy"] },
  { name: "Madhya Pradesh", cities: ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa", "Chhindwara"] },
  { name: "Maharashtra", cities: ["Nagpur", "Mumbai", "Pune", "Nashik", "Thane", "Navi Mumbai", "Chhatrapati Sambhajinagar", "Amravati", "Kolhapur", "Solapur", "Wardha", "Chandrapur", "Akola", "Bhandara", "Gondia", "Yavatmal", "Nanded", "Jalgaon", "Sangli", "Latur", "Ahilyanagar"] },
  { name: "Manipur", cities: ["Imphal", "Thoubal", "Churachandpur", "Bishnupur"] },
  { name: "Meghalaya", cities: ["Shillong", "Tura", "Jowai", "Nongpoh"] },
  { name: "Mizoram", cities: ["Aizawl", "Lunglei", "Champhai", "Serchhip"] },
  { name: "Nagaland", cities: ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"] },
  { name: "Odisha", cities: ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore", "Bhadrak"] },
  { name: "Puducherry", cities: ["Puducherry", "Karaikal", "Mahe", "Yanam"] },
  { name: "Punjab", cities: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Pathankot", "Hoshiarpur"] },
  { name: "Rajasthan", cities: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar", "Bhilwara", "Sikar", "Pali"] },
  { name: "Sikkim", cities: ["Gangtok", "Namchi", "Gyalshing", "Mangan"] },
  { name: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Tiruppur", "Hosur"] },
  { name: "Telangana", cities: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Secunderabad", "Mahbubnagar", "Siddipet"] },
  { name: "Tripura", cities: ["Agartala", "Udaipur", "Dharmanagar", "Kailasahar"] },
  { name: "Uttar Pradesh", cities: ["Lucknow", "Kanpur", "Noida", "Ghaziabad", "Agra", "Varanasi", "Prayagraj", "Meerut", "Bareilly", "Aligarh", "Moradabad", "Gorakhpur", "Mathura"] },
  { name: "Uttarakhand", cities: ["Dehradun", "Haridwar", "Rishikesh", "Haldwani", "Roorkee", "Nainital", "Rudrapur"] },
  { name: "West Bengal", cities: ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Bardhaman", "Kharagpur", "Darjeeling"] },
];

export const stateNames: readonly string[] = indianStates.map((s) => s.name);
