
const STORAGE_KEY = "campusFlowData_v2";

const defaultData = {
  profile: {
    name: "Mumtaz Ali",
    roll: "",
    department: "Information Technology",
    semester: "6th Semester"
  },

  courses: [
    { id: 1, name: "Computer Architecture", code: "IT-601", instructor: "", credits: 2, type: "Theory", timeSlot: "Monday, 11:00 AM - 1:00 PM" },
    { id: 2, name: "Mobile Application & Development", code: "IT-602", instructor: "", credits: 2, type: "Theory", timeSlot: "Monday, 2:00 PM - 4:00 PM" },
    { id: 3, name: "Mobile Application & Development - Lab", code: "IT-603", instructor: "", credits: 1, type: "Lab", timeSlot: "Tuesday, 9:00 AM - 10:00 AM" },
    { id: 4, name: "Cloud Computing - Lab", code: "IT-604", instructor: "", credits: 1, type: "Lab", timeSlot: "Tuesday, 10:00 AM - 11:00 AM" },
    { id: 5, name: "IT Infrastructure - Lab", code: "IT-605", instructor: "", credits: 1, type: "Lab", timeSlot: "Tuesday, 1:00 PM - 2:00 PM" },
    { id: 6, name: "Parallel & Distributed Computing - Lab", code: "IT-606", instructor: "", credits: 1, type: "Lab", timeSlot: "Tuesday, 2:00 PM - 3:00 PM" },
    { id: 7, name: "HCI & Computer Graphics", code: "IT-607", instructor: "", credits: 2, type: "Theory", timeSlot: "Wednesday, 9:00 AM - 11:00 AM" },
    { id: 8, name: "Parallel & Distributed Computing", code: "IT-608", instructor: "", credits: 2, type: "Theory", timeSlot: "Wednesday, 1:00 PM - 3:00 PM" },
    { id: 9, name: "HCI & Computer Graphics - Lab", code: "IT-609", instructor: "", credits: 1, type: "Lab", timeSlot: "Wednesday, 3:00 PM - 4:00 PM" },
    { id: 10, name: "Cloud Computing", code: "IT-610", instructor: "", credits: 2, type: "Theory", timeSlot: "Friday, 9:00 AM - 11:00 AM" },
    { id: 11, name: "Computer Architecture - Lab", code: "IT-611", instructor: "", credits: 1, type: "Lab", timeSlot: "Friday, 12:00 PM - 1:00 PM" },
    { id: 12, name: "IT Infrastructure", code: "IT-612", instructor: "", credits: 2, type: "Theory", timeSlot: "Friday, 2:00 PM - 4:00 PM" }
  ],

  assignments: [],
  attendance: [],
  gpaRecords: []
};

function getData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? { ...structuredClone(defaultData), ...JSON.parse(saved) }
      : structuredClone(defaultData);
  } catch (error) {
    console.error("Could not load CampusFlow data:", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(CampusData));
}

function resetData() {
  CampusData = structuredClone(defaultData);
  window.CampusData = CampusData;
  saveData();
}

let CampusData = getData();

window.CampusData = CampusData;
window.getData = getData;
window.saveData = saveData;
window.resetData = resetData;
