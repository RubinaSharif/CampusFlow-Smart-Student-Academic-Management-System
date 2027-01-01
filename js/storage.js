
const STORAGE_KEY = "campusFlowData_v2";
let activeUserId = null;

const defaultData = {
    profile: {
        name: "",
        roll: "",
        department: "",
        semester: ""
    },
    courses: [],
    assignments: [],
    attendance: [],
    gpaRecords: []
};

function getData() {
    if (!activeUserId) {
        return structuredClone(defaultData);
    }

    try {
        const saved = localStorage.getItem(`${STORAGE_KEY}_${activeUserId}`);

        return saved
            ? { ...structuredClone(defaultData), ...JSON.parse(saved) }
            : structuredClone(defaultData);

    } catch (error) {
        console.error("Could not load CampusFlow data:", error);
        return structuredClone(defaultData);
    }
}

function saveData() {
    if (!activeUserId) return;

    try {
        localStorage.setItem(
            `${STORAGE_KEY}_${activeUserId}`,
            JSON.stringify(CampusData)
        );
    } catch (error) {
        console.error("Could not save CampusFlow data:", error);
    }
}

function setActiveUser(userId) {
    activeUserId = userId;
    CampusData = getData();
    window.CampusData = CampusData;
}

function resetData() {
    CampusData = structuredClone(defaultData);
    window.CampusData = CampusData;
    saveData();
}

let CampusData = structuredClone(defaultData);

window.CampusData = CampusData;
window.getData = getData;
window.saveData = saveData;
window.resetData = resetData;
window.setActiveUser = setActiveUser;
