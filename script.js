/* ==========================================================
   MARITIME SIM
   Marine Engineering Learning and Simulation Platform
   Complete JavaScript replacement
   Educational simulator, not actual shipboard machinery control
   ========================================================== */

const app = document.getElementById("app");

const STORAGE = {
    xp: "ms_xp_v4",
    detective: "ms_detective_v4",
    tasks: "ms_tasks_v4",
    examBest: "ms_exam_best_v4",
    notes: "ms_notes_v4",
    sim: "ms_sim_v4"
};

function loadData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data === null ? fallback : JSON.parse(data);
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let xp = loadData(STORAGE.xp, 0);
let completedCases = loadData(STORAGE.detective, []);
let completedTasks = loadData(STORAGE.tasks, []);
let bestExam = loadData(STORAGE.examBest, 0);

let currentPage = "dashboard";
let currentSystem = "cooling";
let currentEquipment = "pump";
let currentCase = 0;
let currentTask = 0;
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let examQuestions = [];
let examAnswers = {};
let examSubmitted = false;
let examScore = 0;
let simulatorLog = [];
let simulatorInterval = null;

let simulator = loadData(STORAGE.sim, {});

function awardXP(amount, message = "") {
    xp += amount;
    saveData(STORAGE.xp, xp);
    if (message) showToast(message + " +" + amount + " XP");
}

function showToast(message) {
    let toast = document.getElementById("ms-toast");
    if (!toast) return;

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

function button(text, action, className = "") {
    return `<button class="${className}" onclick="${action}">${text}</button>`;
}

function card(title, content) {
    return `<section class="card"><h3>${title}</h3>${content}</section>`;
}

function statistic(label, value) {
    return `<div class="stat-card">
        <small>${label}</small>
        <h2>${value}</h2>
    </div>`;
}

const pageTitles = {
    dashboard: "Dashboard",
    systems: "System Explorer",
    detective: "Machinery Detective",
    quiz: "Knowledge Test",
    exam: "Exam Generator",
    toolbox: "Engineering Toolbox",
    notes: "Study Notes",
    progress: "Cadet Progress",
    survival: "Shipboard Guide",
    engineRoom: "Interactive Engine Room"
};

function setupNavigation() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            showPage(btn.dataset.page);
        });
    });
}

function showPage(page) {
    currentPage = page;

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === page);
    });

    const title = document.getElementById("page-title");
    if (title) title.textContent = pageTitles[page] || page;

    const pages = {
        dashboard,
        systems: systemExplorer,
        detective: machineryDetective,
        quiz: knowledgeTest,
        exam: examGenerator,
        toolbox: engineeringToolbox,
        notes: studyNotes,
        progress: cadetProgress,
        survival: shipboardGuide,
        engineRoom: interactiveEngineRoom
    };

    app.innerHTML = (pages[page] || dashboard)();
}

/* ==========================================================
   DASHBOARD
   ========================================================== */

function dashboard() {
    return `
    <div class="hero">
        <h2>MARITIME SIM</h2>
        <p>Marine Engineering Training and Machinery Simulation</p>
        <p>Study shipboard systems, practise troubleshooting,
        operate simulated equipment and improve your engineering knowledge.</p>
    </div>

    <div class="grid">
        ${statistic("Experience Points", xp)}
        ${statistic("Cases Solved", completedCases.length)}
        ${statistic("Tasks Completed", completedTasks.length)}
        ${statistic("Best Exam Score", bestExam + "%")}
    </div>

    <h2>Training Modules</h2>

    <div class="grid">
        ${card("Interactive Engine Room",
            button("Enter Simulator", "showPage('engineRoom')"))}

        ${card("System Explorer",
            button("Study Systems", "showPage('systems')"))}

        ${card("Machinery Detective",
            button("Troubleshoot", "showPage('detective')"))}

        ${card("Knowledge Test",
            button("Start Quiz", "showPage('quiz')"))}

        ${card("Exam Generator",
            button("Take Examination", "showPage('exam')"))}

        ${card("Engineering Toolbox",
            button("Open Calculators", "showPage('toolbox')"))}

        ${card("Study Notes",
            button("Study Machinery", "showPage('notes')"))}

        ${card("Shipboard Guide",
            button("Open Guide", "showPage('survival')"))}
    </div>

    <h2>Suggested Training Sequence</h2>

    <section class="card">
        <ol>
            <li>Learn the purpose and operation of machinery.</li>
            <li>Study the components and flow of each system.</li>
            <li>Practise simulated equipment operation.</li>
            <li>Diagnose abnormal operating conditions.</li>
            <li>Complete tasks and review your mistakes.</li>
        </ol>
    </section>
    `;
}

/* ==========================================================
   SYSTEM EXPLORER
   ========================================================== */

const systems = {
    cooling: {
        title: "Central Cooling Water System",
        purpose: "Remove heat from machinery and maintain suitable operating temperatures.",
        flow: "Sea chest → Sea-water pump → Central cooler → Overboard. The fresh-water circuit circulates through machinery and the cooler.",
        components: [
            "Sea chest",
            "Sea-water strainer",
            "Sea-water pump",
            "Central cooler",
            "Fresh-water circulating pump",
            "Expansion tank",
            "Temperature control valve"
        ],
        operation: [
            "Inspect sea-water suction and strainer condition.",
            "Check valve line-up and pump readiness.",
            "Start the pump according to the approved procedure.",
            "Confirm flow, pressure and temperatures.",
            "Monitor cooler performance and leakage."
        ],
        faults: [
            "High cooling outlet temperature",
            "Low pump discharge pressure",
            "Cooler fouling",
            "Strainer blockage",
            "Air ingress"
        ],
        inspection: [
            "Compare inlet and outlet temperatures.",
            "Check cooler differential pressure.",
            "Inspect pump vibration and leakage.",
            "Check strainer condition."
        ]
    },

    lubrication: {
        title: "Lubrication System",
        purpose: "Lubricate bearings and moving components, remove heat and reduce friction.",
        flow: "Sump → Pump → Filter → Cooler → Engine lubrication points → Sump.",
        components: [
            "Oil sump",
            "Lubricating oil pump",
            "Relief valve",
            "Filter",
            "Oil cooler",
            "Oil pressure regulating valve",
            "Bearings"
        ],
        operation: [
            "Check sump level and oil condition.",
            "Confirm pump readiness.",
            "Check filter and cooler condition.",
            "Start the pump according to procedures.",
            "Monitor pressure, temperature and leakage."
        ],
        faults: [
            "Low lubricating oil pressure",
            "High oil temperature",
            "Filter restriction",
            "Oil contamination",
            "Pump wear"
        ],
        inspection: [
            "Check oil level.",
            "Review pressure trends.",
            "Monitor temperature.",
            "Inspect filter differential pressure."
        ]
    },

    fuel: {
        title: "Fuel Oil System",
        purpose: "Transfer, condition and supply fuel for combustion.",
        flow: "Storage → Settling → Separator → Service tank → Booster system → Engine.",
        components: [
            "Storage tank",
            "Settling tank",
            "Fuel separator",
            "Service tank",
            "Booster pump",
            "Fuel heater",
            "Filters",
            "Viscosity controller"
        ],
        operation: [
            "Verify the correct tank and line-up.",
            "Drain water from tanks as scheduled.",
            "Operate separator according to maker guidance.",
            "Maintain fuel temperature and viscosity.",
            "Monitor filter pressure drop."
        ],
        faults: [
            "Low fuel pressure",
            "High filter differential pressure",
            "Poor separation",
            "Incorrect fuel viscosity",
            "Fuel leakage"
        ],
        inspection: [
            "Check tank levels.",
            "Monitor fuel temperature.",
            "Check filter pressure drop.",
            "Inspect leakage and separator operation."
        ]
    },

    air: {
        title: "Compressed Air System",
        purpose: "Supply starting air and control or service air.",
        flow: "Compressor → Cooler → Separator → Receiver → Distribution.",
        components: [
            "Air compressor",
            "Intercooler",
            "Aftercooler",
            "Moisture separator",
            "Air receiver",
            "Drain",
            "Safety valve"
        ],
        operation: [
            "Check oil and cooling.",
            "Inspect drains and leakage.",
            "Start compressor according to procedure.",
            "Monitor pressure build-up.",
            "Check temperature and cut-out operation."
        ],
        faults: [
            "Slow pressure build-up",
            "High discharge temperature",
            "Excessive condensate",
            "Air leakage",
            "Frequent compressor cycling"
        ],
        inspection: [
            "Drain condensate.",
            "Inspect cooling.",
            "Check compressor temperature.",
            "Inspect receiver and safety devices."
        ]
    },

    bilge: {
        title: "Bilge System",
        purpose: "Collect and manage water from machinery spaces and other designated areas.",
        flow: "Bilge well → Strainer → Bilge pump → Approved handling or treatment route.",
        components: [
            "Bilge wells",
            "Bilge pump",
            "Strainer",
            "Bilge manifold",
            "Holding tank",
            "Oil water separator",
            "Oil content monitor"
        ],
        operation: [
            "Identify the source and contents.",
            "Inspect bilge well and strainer.",
            "Verify the approved line-up.",
            "Monitor pump and treatment equipment.",
            "Follow pollution prevention procedures."
        ],
        faults: [
            "High bilge level",
            "Pump fails to prime",
            "Blocked suction",
            "Pump failure",
            "Oil content monitor alarm"
        ],
        inspection: [
            "Check bilge levels.",
            "Inspect strainer.",
            "Inspect pump and leakage.",
            "Verify alarms."
        ]
    },

    electrical: {
        title: "Shipboard Electrical System",
        purpose: "Generate and distribute electrical power to shipboard equipment.",
        flow: "Generator → Circuit breaker → Busbar → Distribution → Electrical loads.",
        components: [
            "Diesel engine",
            "Alternator",
            "Governor",
            "AVR",
            "Circuit breaker",
            "Busbar",
            "Protection relays"
        ],
        operation: [
            "Check generator readiness.",
            "Start and stabilize the generator.",
            "Verify voltage and frequency.",
            "Synchronize according to authorized procedure.",
            "Monitor load and protection."
        ],
        faults: [
            "Low frequency",
            "Low voltage",
            "Reverse power",
            "Generator overload",
            "Unequal load sharing"
        ],
        inspection: [
            "Check voltage and frequency.",
            "Monitor load.",
            "Review alarms.",
            "Inspect cooling and lubrication."
        ]
    },

    fwg: {
        title: "Freshwater Generator",
        purpose: "Produce freshwater from seawater through evaporation and condensation.",
        flow: "Feed seawater → Evaporator → Vapour → Condenser → Freshwater collection.",
        components: [
            "Evaporator",
            "Condenser",
            "Ejector",
            "Feed pump",
            "Demister",
            "Salinometer",
            "Freshwater pump"
        ],
        operation: [
            "Establish cooling and ejector operation.",
            "Verify vacuum.",
            "Introduce heating and feed according to procedure.",
            "Monitor vacuum and temperatures.",
            "Monitor salinity and water diversion."
        ],
        faults: [
            "Vacuum loss",
            "High salinity",
            "Low production",
            "Scaling",
            "Air leakage"
        ],
        inspection: [
            "Monitor vacuum.",
            "Check salinity.",
            "Inspect condenser performance.",
            "Check scaling."
        ]
    },

    hydraulic: {
        title: "Hydraulic System",
        purpose: "Transmit power through pressurized fluid to actuators and machinery.",
        flow: "Reservoir → Pump → Pressure control → Directional valve → Actuator → Return.",
        components: [
            "Reservoir",
            "Hydraulic pump",
            "Suction filter",
            "Pressure relief valve",
            "Directional valve",
            "Actuator",
            "Return filter"
        ],
        operation: [
            "Check oil level and condition.",
            "Inspect hoses and leakage.",
            "Confirm controls are neutral.",
            "Start according to procedures.",
            "Monitor pressure and temperature."
        ],
        faults: [
            "Slow actuator",
            "High hydraulic temperature",
            "Pressure loss",
            "Oil leakage",
            "Filter restriction"
        ],
        inspection: [
            "Inspect hoses and fittings.",
            "Check oil condition.",
            "Monitor temperature.",
            "Review pressure and filter differential."
        ]
    },

    boiler: {
        title: "Auxiliary Boiler",
        purpose: "Generate steam for heating and shipboard services.",
        flow: "Feedwater → Boiler → Steam distribution. Fuel and combustion air provide heat.",
        components: [
            "Boiler drum",
            "Burner",
            "Feedwater pump",
            "Water level controls",
            "Flame safeguard",
            "Safety valves",
            "Pressure controls"
        ],
        operation: [
            "Verify boiler readiness and water level.",
            "Check feedwater and combustion systems.",
            "Follow approved purge and start-up sequence.",
            "Monitor pressure and water level.",
            "Check alarms and combustion."
        ],
        faults: [
            "Low water level",
            "Flame failure",
            "Pressure instability",
            "Feed pump failure",
            "Poor combustion"
        ],
        inspection: [
            "Monitor water level.",
            "Check pressure.",
            "Inspect flame indication.",
            "Check feedwater and alarms."
        ]
    }
};

function systemExplorer() {
    return `
    <h2>System Explorer</h2>
    <p>Review shipboard machinery systems, operating principles,
    components, operating procedures and common faults.</p>

    <div class="grid">
        ${Object.keys(systems).map(key =>
            card(systems[key].title,
                button("Study System", `openSystem('${key}')`)
            )
        ).join("")}
    </div>

    <div id="system-detail"></div>
    `;
}

function openSystem(key) {
    const s = systems[key];

    document.getElementById("system-detail").innerHTML = card(
        s.title,
        `
        <h4>Purpose</h4>
        <p>${s.purpose}</p>

        <h4>System flow</h4>
        <p>${s.flow}</p>

        <h4>Components</h4>
        <ul>${s.components.map(x => `<li>${x}</li>`).join("")}</ul>

        <h4>Operating sequence</h4>
        <ol>${s.operation.map(x => `<li>${x}</li>`).join("")}</ol>

        <h4>Common faults</h4>
        <ul>${s.faults.map(x => `<li>${x}</li>`).join("")}</ul>

        <h4>Inspection priorities</h4>
        <ul>${s.inspection.map(x => `<li>${x}</li>`).join("")}</ul>
        `
    );
}

/* ==========================================================
   MACHINERY DETECTIVE
   ========================================================== */

const cases = [
    {
        title: "Cooling Water Temperature",
        symptom: "Cooling water temperature rises steadily while pump discharge pressure appears normal.",
        options: [
            "Check cooler heat-transfer performance, flow and temperature trends.",
            "Increase pump speed immediately without checking the system.",
            "Close the discharge valve to increase pressure.",
            "Assume the temperature instrument is faulty."
        ],
        answer: 0,
        explanation: "Pressure alone does not confirm sufficient heat transfer. Check cooler fouling, flow, control valve position and instrument accuracy."
    },
    {
        title: "Lubricating Oil Pressure",
        symptom: "Lubricating oil pressure decreases after the machinery reaches operating temperature.",
        options: [
            "Check viscosity, pump condition, relief valve behaviour and possible wear.",
            "Add any available oil.",
            "Close the filter bypass while running.",
            "Increase machinery load."
        ],
        answer: 0,
        explanation: "Oil viscosity decreases as temperature rises. Assess the system using readings, maker limits and approved procedures."
    },
    {
        title: "Generator Frequency",
        symptom: "Generator frequency falls as load increases while voltage stays relatively stable.",
        options: [
            "Assess governor response, load and prime mover condition.",
            "Adjust the AVR only.",
            "Disable generator protection.",
            "Raise voltage to correct frequency."
        ],
        answer: 0,
        explanation: "Frequency relates to generator speed. The governor and prime mover influence speed regulation."
    },
    {
        title: "Compressed Air",
        symptom: "Air receiver pressure takes longer than normal to recover.",
        options: [
            "Inspect leakage, compressor capacity, cooling and valves.",
            "Raise the receiver safety valve setting.",
            "Block cooling flow.",
            "Disable cut-out controls."
        ],
        answer: 0,
        explanation: "Leakage, valve problems, cooling and reduced compressor capacity affect pressure recovery."
    },
    {
        title: "Freshwater Generator",
        symptom: "Freshwater production falls and vacuum becomes unstable.",
        options: [
            "Check ejector performance, seawater flow, air ingress and fouling.",
            "Increase heating immediately.",
            "Ignore vacuum.",
            "Close the condenser outlet."
        ],
        answer: 0,
        explanation: "Vacuum and condenser performance influence evaporation and production."
    },
    {
        title: "Fuel Purifier",
        symptom: "Separation quality decreases and discharge becomes unusually frequent.",
        options: [
            "Review feed temperature, throughput, interface setting and bowl condition.",
            "Increase throughput.",
            "Remove safety interlocks.",
            "Reduce feed temperature."
        ],
        answer: 0,
        explanation: "Separation depends on correct temperature, flow, setup and separator condition."
    },
    {
        title: "Bilge Pump",
        symptom: "The bilge pump runs but the level does not decrease.",
        options: [
            "Check suction line-up, strainer, priming and discharge path.",
            "Close suction while running.",
            "Use an unapproved discharge route.",
            "Ignore the level alarm."
        ],
        answer: 0,
        explanation: "A running motor does not prove the pump is delivering flow."
    },
    {
        title: "Hydraulic System",
        symptom: "An actuator moves slowly and oil temperature increases.",
        options: [
            "Check load, flow restrictions, leakage, relief flow and cooling.",
            "Increase relief pressure without checking limits.",
            "Keep cycling the actuator.",
            "Use an unapproved hydraulic fluid."
        ],
        answer: 0,
        explanation: "Restrictions, excessive load, relief flow and internal leakage affect response and temperature."
    },
    {
        title: "Boiler",
        symptom: "The burner trips and flame indication is lost.",
        options: [
            "Investigate the trip and follow the approved restart sequence.",
            "Bypass the flame safeguard.",
            "Repeatedly reset without investigation.",
            "Increase fuel beyond the specified range."
        ],
        answer: 0,
        explanation: "Flame safeguards protect against unsafe combustion. Identify the cause before restart."
    },
    {
        title: "Reverse Power",
        symptom: "Reverse power indication appears on a generator operating in parallel.",
        options: [
            "Follow the vessel procedure and assess prime mover input and protection.",
            "Raise AVR voltage.",
            "Disable reverse power protection.",
            "Increase load without assessment."
        ],
        answer: 0,
        explanation: "Reverse power means the generator is absorbing power. Prime mover input and protection response need prompt attention."
    },
    {
        title: "Pump Vibration",
        symptom: "A pump develops vibration after maintenance.",
        options: [
            "Review alignment, mounting, bearings, coupling and operating conditions.",
            "Ignore vibration if flow is normal.",
            "Increase discharge pressure.",
            "Loosen mounting bolts."
        ],
        answer: 0,
        explanation: "Alignment, mounting, bearings, imbalance and hydraulic operating conditions are common contributors."
    },
    {
        title: "Heat Exchanger",
        symptom: "Heat exchanger performance decreases over several weeks.",
        options: [
            "Compare temperature and differential pressure trends and inspect fouling.",
            "Increase all pressures without assessment.",
            "Close both outlets.",
            "Assume the instrument readings are wrong."
        ],
        answer: 0,
        explanation: "Trend data help assess fouling, flow restriction and heat-transfer performance."
    }
];

function machineryDetective() {
    return `
    <h2>Machinery Detective</h2>
    <p>Review a reported machinery condition and select the best initial assessment.</p>

    <div class="grid">
        ${statistic("Cases", cases.length)}
        ${statistic("Completed", completedCases.length)}
    </div>

    <div id="case-container">${renderCase()}</div>
    `;
}

function renderCase() {
    const q = cases[currentCase % cases.length];

    return `
    <section class="card">
        <small>CASE ${currentCase + 1} / ${cases.length}</small>
        <h3>${q.title}</h3>

        <h4>Reported condition</h4>
        <p>${q.symptom}</p>

        ${q.options.map((o, i) =>
            `<button class="choice-btn" onclick="answerCase(${i})">
                ${String.fromCharCode(65 + i)}. ${o}
            </button>`
        ).join("")}

        <div id="case-feedback"></div>

        <div class="toolbar">
            ${button("Next Case", "nextCase()")}
        </div>
    </section>
    `;
}

function answerCase(i) {
    const q = cases[currentCase % cases.length];
    const feedback = document.getElementById("case-feedback");

    if (!feedback) return;

    feedback.innerHTML = `
        <div class="result-box">
            <h4>${i === q.answer ? "Best answer" : "Review your choice"}</h4>
            <p>${q.explanation}</p>
        </div>
    `;

    if (i === q.answer && !completedCases.includes(currentCase % cases.length)) {
        completedCases.push(currentCase % cases.length);
        saveData(STORAGE.detective, completedCases);
        awardXP(10, "Case solved");
    }
}

function nextCase() {
    currentCase = (currentCase + 1) % cases.length;
    document.getElementById("case-container").innerHTML = renderCase();
}

/* ==========================================================
   KNOWLEDGE TEST
   ========================================================== */

const quizBank = [
    {
        q: "Which condition most directly creates a risk of pump cavitation?",
        options: [
            "Suction pressure falls sufficiently for vapour bubbles to form.",
            "Discharge pressure is always high.",
            "The pump operates at low speed.",
            "The fluid is always cold."
        ],
        a: 0,
        e: "Cavitation occurs when local fluid pressure falls below vapour pressure."
    },
    {
        q: "What does a rising filter differential pressure generally indicate?",
        options: [
            "Increasing restriction or filter loading.",
            "The filter is becoming cleaner.",
            "The pump is stopped.",
            "The filter has no restriction."
        ],
        a: 0,
        e: "Increasing differential pressure often indicates contaminant accumulation."
    },
    {
        q: "What does an AVR primarily regulate?",
        options: [
            "Generator voltage through excitation.",
            "Prime mover fuel directly.",
            "Propeller pitch.",
            "Cooling water flow."
        ],
        a: 0,
        e: "An AVR regulates alternator excitation and voltage."
    },
    {
        q: "What is the purpose of an expansion tank?",
        options: [
            "Accommodate expansion and support filling and venting.",
            "Increase seawater salinity.",
            "Replace the circulation pump.",
            "Remove all heat."
        ],
        a: 0,
        e: "The tank accommodates expansion and supports system filling and venting."
    },
    {
        q: "Which condition often causes high compressor discharge temperature?",
        options: [
            "Cooling problems or abnormal compression conditions.",
            "Correct cooling and normal load.",
            "A properly drained receiver.",
            "Low ambient temperature alone."
        ],
        a: 0,
        e: "Check cooling, intake, compression and operating condition."
    },
    {
        q: "Why does purifier feed temperature influence separation?",
        options: [
            "Temperature affects viscosity and separation behaviour.",
            "It directly controls generator frequency.",
            "It replaces bowl inspection.",
            "It controls ship speed."
        ],
        a: 0,
        e: "Temperature affects fluid viscosity and the separation process."
    },
    {
        q: "What is one cause of hydraulic system overheating?",
        options: [
            "Excessive relief flow or high system load.",
            "Correct reservoir level.",
            "A stopped pump.",
            "Correctly operating cooling."
        ],
        a: 0,
        e: "Relief flow converts energy into heat. Excessive load and poor cooling also increase temperature."
    },
    {
        q: "Why monitor salinity at a freshwater generator?",
        options: [
            "Check product-water quality and diversion control.",
            "Measure engine RPM.",
            "Increase vacuum.",
            "Control boiler flame."
        ],
        a: 0,
        e: "Salinity helps identify carry-over or contamination and controls product-water diversion."
    },
    {
        q: "What is the best approach to an unfamiliar alarm?",
        options: [
            "Identify the alarm and condition, then follow vessel procedure.",
            "Silence every alarm.",
            "Disable the sensor.",
            "Change several controls immediately."
        ],
        a: 0,
        e: "Assess the condition before acting. Use the approved procedure."
    },
    {
        q: "What is a governor's role on a generator?",
        options: [
            "Control prime mover speed and support frequency regulation.",
            "Regulate alternator excitation.",
            "Control seawater salinity.",
            "Measure bearing temperature."
        ],
        a: 0,
        e: "The governor regulates prime mover speed. The AVR primarily regulates voltage."
    },
    {
        q: "What is the main purpose of a pressure relief valve?",
        options: [
            "Protect a system from excessive pressure.",
            "Increase fluid viscosity.",
            "Remove all contaminants.",
            "Control motor frequency."
        ],
        a: 0,
        e: "A relief valve limits pressure according to its design and setting."
    },
    {
        q: "Why inspect pump suction strainers?",
        options: [
            "Restrictions affect suction flow and pump performance.",
            "Strainers increase engine RPM.",
            "Strainers regulate generator voltage.",
            "They eliminate the need for pump maintenance."
        ],
        a: 0,
        e: "Blockage restricts flow and can contribute to cavitation or loss of performance."
    },
    {
        q: "What is a useful first step when a motor current reading changes?",
        options: [
            "Compare load, voltage, phase balance and mechanical condition.",
            "Ignore it.",
            "Change breaker ratings.",
            "Increase voltage without checking."
        ],
        a: 0,
        e: "Electrical and mechanical conditions both influence current."
    },
    {
        q: "What does a temperature difference across a cooler help assess?",
        options: [
            "Heat-transfer performance alongside flow and pressure data.",
            "Ship speed only.",
            "Generator synchronization.",
            "Fuel tank level."
        ],
        a: 0,
        e: "Temperature difference helps evaluate heat exchange when considered with flow and other readings."
    },
    {
        q: "Why remove condensate from compressed-air receivers?",
        options: [
            "Water accumulation can damage equipment and affect air quality.",
            "Condensate increases compressor capacity.",
            "It raises generator voltage.",
            "It replaces lubrication."
        ],
        a: 0,
        e: "Condensate contributes to corrosion and downstream problems."
    },
    {
        q: "What is the best response to a suspected hydraulic hose leak?",
        options: [
            "Follow isolation, depressurization and safe inspection procedures.",
            "Touch the leak to identify it.",
            "Increase pressure.",
            "Continue operating without assessment."
        ],
        a: 0,
        e: "Hydraulic injection injuries are serious. Isolate and depressurize according to procedure."
    },
    {
        q: "Why is boiler water level monitoring important?",
        options: [
            "Protect the boiler and support safe steam generation.",
            "Control ship speed.",
            "Regulate alternator excitation.",
            "Replace burner inspection."
        ],
        a: 0,
        e: "Boiler water level is a critical safety and operating parameter."
    },
    {
        q: "What does a pump operating point represent?",
        options: [
            "The intersection of pump performance and system characteristics.",
            "The pump nameplate alone.",
            "The motor voltage only.",
            "The discharge valve position only."
        ],
        a: 0,
        e: "The operating point depends on the pump curve and system resistance."
    },
    {
        q: "What is an advantage of recording machinery trends?",
        options: [
            "Detect gradual changes and compare current conditions with normal values.",
            "Replace all inspections.",
            "Eliminate alarms.",
            "Remove the need for maintenance."
        ],
        a: 0,
        e: "Trend records support early identification of changing machinery conditions."
    },
    {
        q: "What is the purpose of generator protection?",
        options: [
            "Detect abnormal conditions and protect equipment.",
            "Increase fuel consumption.",
            "Replace the governor.",
            "Control freshwater production."
        ],
        a: 0,
        e: "Protection detects abnormal electrical conditions and initiates appropriate actions."
    }
];

function knowledgeTest() {
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;

    return `
    <h2>Knowledge Test</h2>
    <p>Test your marine engineering knowledge.</p>
    <div id="quiz-container">${renderQuiz()}</div>
    `;
}

function renderQuiz() {
    if (quizIndex >= quizBank.length) {
        return `
            <section class="card">
                <h2>Quiz Completed</h2>
                <h3>${quizScore}/${quizBank.length}</h3>
                <p>${Math.round(quizScore / quizBank.length * 100)}%</p>
                ${button("Retry Quiz", "showPage('quiz')")}
            </section>
        `;
    }

    const q = quizBank[quizIndex];

    return `
    <section class="card">
        <small>Question ${quizIndex + 1} / ${quizBank.length}</small>
        <h3>${q.q}</h3>

        ${q.options.map((o, i) =>
            `<button class="choice-btn" onclick="answerQuiz(${i})">
                ${String.fromCharCode(65 + i)}. ${o}
            </button>`
        ).join("")}

        <div id="quiz-feedback"></div>

        <div class="toolbar">
            ${button("Next Question", "nextQuiz()")}
        </div>
    </section>
    `;
}

function answerQuiz(i) {
    if (quizAnswered) return;

    quizAnswered = true;
    const q = quizBank[quizIndex];

    if (i === q.a) quizScore++;

    document.getElementById("quiz-feedback").innerHTML = `
        <div class="result-box">
            <h4>${i === q.a ? "Correct" : "Incorrect"}</h4>
            <p>${q.e}</p>
        </div>
    `;
}

function nextQuiz() {
    if (!quizAnswered) {
        showToast("Answer the current question first.");
        return;
    }

    quizIndex++;
    quizAnswered = false;

    if (quizIndex >= quizBank.length) {
        awardXP(quizScore * 2, "Quiz completed");
    }

    document.getElementById("quiz-container").innerHTML = renderQuiz();
}

/* ==========================================================
   EXAM GENERATOR
   ========================================================== */

const examBank = [...quizBank.map(q => [q.q, q.options, q.a, q.e]),

["A pump is operating with reduced flow. Which assessment is most appropriate?",
["Verify system line-up, suction condition, restrictions, pump condition and measured flow.",
"Replace the pump without inspection.",
"Increase voltage manually.",
"Close the discharge valve."],0,
"Verify the complete system and operating conditions before concluding."],

["A generator frequency decreases as electrical load increases. What should be assessed?",
["Prime mover power, governor response and load.",
"AVR excitation alone.",
"Sea-water salinity.",
"Freshwater tank level."],0,
"Frequency is related to prime mover speed and governor response."],

["What is a good troubleshooting practice?",
["Record baseline readings and evaluate changes systematically.",
"Change every control simultaneously.",
"Ignore readings.",
"Use guesses instead of measurements."],0,
"Baseline measurements support controlled fault diagnosis."],

["What could cause a pump to lose prime?",
["Air ingress, suction leakage or unsuitable suction conditions.",
"Correct suction line-up.",
"Correct pump speed.",
"Correct liquid level."],0,
"Loss of prime can result from air ingress and suction conditions."],

["What should you do when an unfamiliar protection alarm appears?",
["Assess the alarm and follow the shipboard response procedure.",
"Bypass the protection.",
"Continue regardless of condition.",
"Reset repeatedly without investigation."],0,
"Protection alarms require assessment and approved action."],

["What does three-phase electrical power calculation depend on?",
["Line voltage, line current and power factor.",
"Tank level and salinity.",
"RPM only.",
"Temperature only."],0,
"Three-phase power is commonly estimated using √3 × V × I × power factor."],

["Why is preventive maintenance important?",
["Reduce failure risk and identify deterioration before breakdown.",
"Eliminate all inspections.",
"Remove operating limits.",
"Replace emergency procedures."],0,
"Preventive maintenance supports equipment reliability and safe operation."],

["Why monitor bearing temperature?",
["Detect abnormal friction, lubrication or cooling conditions.",
"Control fuel tank capacity.",
"Regulate generator voltage.",
"Measure seawater salinity."],0,
"Temperature trends can indicate bearing and lubrication problems."],

["What is the role of a directional control valve?",
["Direct hydraulic fluid flow to control actuator movement.",
"Measure engine RPM.",
"Control generator frequency.",
"Remove contaminants."],0,
"Directional valves route fluid through selected ports."],

["Why is lockout and tagout important?",
["Prevent unexpected energization or movement during work.",
"Increase system pressure.",
"Improve fuel combustion.",
"Replace risk assessment."],0,
"Isolation protects personnel from hazardous energy."],

["What does low suction pressure indicate?",
["Possible restriction, low supply, leakage or unsuitable suction conditions.",
"Always a normal condition.",
"Correct pump priming.",
"Guaranteed high flow."],0,
"Low suction pressure requires assessment of the supply and suction path."],

["Why monitor exhaust temperatures?",
["Identify combustion, load or cylinder performance differences.",
"Control seawater salinity.",
"Replace lubrication readings.",
"Measure tank volume."],0,
"Exhaust temperatures help assess combustion and engine performance."],

["What is the function of a generator circuit breaker?",
["Connect or isolate the generator from the electrical bus.",
"Control freshwater production.",
"Regulate oil viscosity.",
"Remove condensate."],0,
"Breakers connect and isolate circuits and support electrical protection."],

["Why maintain hydraulic fluid cleanliness?",
["Contaminants damage components and affect valve and pump operation.",
"Contaminants improve lubrication.",
"Cleanliness is irrelevant.",
"Contaminants increase actuator accuracy."],0,
"Contamination can cause wear, restriction and control problems."],

["What does an oil cooler do?",
["Transfer heat from lubricating oil to a cooling medium.",
"Produce compressed air.",
"Regulate generator frequency.",
"Separate fuel."],0,
"Oil coolers control lubricant temperature."],

["What is the purpose of a boiler flame safeguard?",
["Monitor combustion safety and protect against unsafe flame conditions.",
"Control generator load.",
"Replace water level control.",
"Increase pressure beyond limits."],0,
"Flame safeguards monitor and protect the burner system."],

["What is the purpose of a centrifugal pump impeller?",
["Transfer energy to the fluid.",
"Measure pressure.",
"Regulate generator excitation.",
"Remove air from receivers."],0,
"The impeller transfers rotational energy to fluid."],

["Why monitor tank levels?",
["Maintain operating supply and prevent overflow or depletion.",
"Control generator frequency.",
"Measure pump vibration.",
"Replace valve inspection."],0,
"Level monitoring supports safe tank operation."],

["What is the main function of a freshwater generator condenser?",
["Condense vapour into freshwater.",
"Compress starting air.",
"Regulate generator voltage.",
"Transfer fuel."],0,
"The condenser removes heat from vapour to produce condensate."],

["What is an appropriate response to a suspected oil leak?",
["Assess the source and follow containment, isolation and reporting procedures.",
"Ignore the leak.",
"Increase pressure.",
"Use bare hands to check the leak."],0,
"Leaks require safe assessment, containment and appropriate action."]];

function examGenerator() {
    examQuestions = [];
    examAnswers = {};
    examSubmitted = false;

    return `
    <h2>Exam Generator</h2>
    <p>20 randomized scenario and knowledge questions.
    Choose the best engineering response.</p>

    <div id="exam-container">
        <section class="card">
            <h3>Examination</h3>
            <p>Answer all questions before submitting.</p>
            ${button("Start Exam", "startExam()")}
        </section>
    </div>
    `;
}

function startExam() {
    examQuestions = [...examBank]
        .sort(() => Math.random() - 0.5)
        .slice(0, 20);

    examAnswers = {};
    examSubmitted = false;
    renderExam();
}

function renderExam() {
    const container = document.getElementById("exam-container");
    if (!container) return;

    container.innerHTML = examQuestions.map((q, i) => `
        <section class="card">
            <h3>${i + 1}. ${q[0]}</h3>

            ${q[1].map((o, j) => `
                <label class="exam-choice">
                    <input type="radio"
                        name="exam${i}"
                        ${examAnswers[i] === j ? "checked" : ""}
                        onchange="setExamAnswer(${i},${j})">
                    ${String.fromCharCode(65 + j)}. ${o}
                </label>
            `).join("")}

            ${examSubmitted ? `
                <div class="result-box">
                    <h4>${examAnswers[i] === q[2] ? "Correct" : "Review"}</h4>
                    <p>${q[3]}</p>
                </div>
            ` : ""}
        </section>
    `).join("") + `
        <section class="card">
            ${examSubmitted ? `
                <h2>Score: ${examScore}/${examQuestions.length}</h2>
                <h3>${Math.round(examScore / examQuestions.length * 100)}%</h3>
                ${button("Generate Another Exam", "startExam()")}
            ` : `
                ${button("Submit Examination", "gradeExam()")}
            `}
        </section>
    `;
}

function setExamAnswer(q, a) {
    examAnswers[q] = a;
}

function gradeExam() {
    if (Object.keys(examAnswers).length !== examQuestions.length) {
        showToast("Answer every question before submission.");
        return;
    }

    examScore = examQuestions.reduce((score, q, i) =>
        score + (examAnswers[i] === q[2] ? 1 : 0), 0);

    examSubmitted = true;

    const percentage = Math.round(examScore / examQuestions.length * 100);

    if (percentage > bestExam) {
        bestExam = percentage;
        saveData(STORAGE.examBest, bestExam);
    }

    awardXP(examScore * 3, "Exam completed");
    renderExam();
}

/* ==========================================================
   ENGINEERING TOOLBOX
   ========================================================== */

function engineeringToolbox() {
    return `
    <h2>Engineering Toolbox</h2>
    <p>Basic marine engineering calculations.</p>

    <div class="grid">
        ${card("Pressure Converter", `
            <input id="barInput" type="number" placeholder="Pressure in bar">
            ${button("Convert", "calcPressure()")}
            <div id="pressureResult"></div>
        `)}

        ${card("Hydraulic Power", `
            <input id="flowInput" type="number" placeholder="Flow rate L/min">
            <input id="hydPressure" type="number" placeholder="Pressure bar">
            ${button("Calculate", "calcHydraulic()")}
            <div id="hydResult"></div>
        `)}

        ${card("Electrical Power", `
            <select id="phaseInput">
                <option value="1">Single phase</option>
                <option value="3">Three phase</option>
            </select>
            <input id="voltageInput" type="number" placeholder="Voltage">
            <input id="currentInput" type="number" placeholder="Current A">
            <input id="pfInput" type="number" value="0.8" placeholder="Power factor">
            ${button("Calculate", "calcElectrical()")}
            <div id="electricalResult"></div>
        `)}

        ${card("Temperature Converter", `
            <input id="tempInput" type="number" placeholder="Temperature °C">
            ${button("Convert", "calcTemperature()")}
            <div id="tempResult"></div>
        `)}

        ${card("RPM Converter", `
            <input id="rpmInput" type="number" placeholder="RPM">
            ${button("Convert", "calcRPM()")}
            <div id="rpmResult"></div>
        `)}

        ${card("Flow Converter", `
            <input id="flowM3Input" type="number" placeholder="Flow m³/h">
            ${button("Convert", "calcFlow()")}
            <div id="flowResult"></div>
        `)}

        ${card("Power Converter", `
            <input id="kwInput" type="number" placeholder="Power kW">
            ${button("Convert", "calcPower()")}
            <div id="powerResult"></div>
        `)}
    </div>
    `;
}

function calcPressure() {
    const v = Number(document.getElementById("barInput").value);
    if (!isFinite(v)) return;

    document.getElementById("pressureResult").innerHTML =
        `${v * 100} kPa<br>${v * 100000} Pa<br>${(v * 14.5038).toFixed(3)} psi`;
}

function calcHydraulic() {
    const f = Number(document.getElementById("flowInput").value);
    const p = Number(document.getElementById("hydPressure").value);

    if (!isFinite(f) || !isFinite(p)) return;

    document.getElementById("hydResult").textContent =
        (f * p / 600).toFixed(3) + " kW ideal hydraulic power";
}

function calcElectrical() {
    const phase = Number(document.getElementById("phaseInput").value);
    const v = Number(document.getElementById("voltageInput").value);
    const i = Number(document.getElementById("currentInput").value);
    const pf = Number(document.getElementById("pfInput").value);

    if (![v, i, pf].every(Number.isFinite)) return;

    const watts = phase === 3
        ? Math.sqrt(3) * v * i * pf
        : v * i * pf;

    document.getElementById("electricalResult").textContent =
        (watts / 1000).toFixed(3) + " kW";
}

function calcTemperature() {
    const c = Number(document.getElementById("tempInput").value);
    if (!isFinite(c)) return;

    document.getElementById("tempResult").textContent =
        `${(c * 9 / 5 + 32).toFixed(2)} °F | ${(c + 273.15).toFixed(2)} K`;
}

function calcRPM() {
    const v = Number(document.getElementById("rpmInput").value);
    if (!isFinite(v)) return;

    document.getElementById("rpmResult").textContent =
        (v / 60).toFixed(3) + " revolutions per second";
}

function calcFlow() {
    const v = Number(document.getElementById("flowM3Input").value);
    if (!isFinite(v)) return;

    document.getElementById("flowResult").textContent =
        `${(v * 1000 / 60).toFixed(2)} L/min | ${(v / 3600).toFixed(6)} m³/s`;
}

function calcPower() {
    const v = Number(document.getElementById("kwInput").value);
    if (!isFinite(v)) return;

    document.getElementById("powerResult").textContent =
        `${(v * 1000).toFixed(2)} W | ${(v * 1.34102).toFixed(3)} HP`;
}

/* ==========================================================
   STUDY NOTES
   ========================================================== */

const notesData = [
    ["Centrifugal Pump",
    "A centrifugal pump transfers energy from a rotating impeller to fluid. Important components include the casing, impeller, shaft, bearings, seal, suction and discharge connections. Check priming, suction conditions, vibration, leakage and pressure."],

    ["Marine Diesel Engine",
    "A diesel engine converts fuel energy into mechanical energy through combustion. Monitor lubrication, cooling, fuel, exhaust temperatures, cylinder conditions, load, vibration and alarms."],

    ["Freshwater Generator",
    "Many marine freshwater generators operate under vacuum. Vacuum reduces the boiling temperature of seawater. Vapour condenses and the product water passes quality monitoring and diversion arrangements."],

    ["Air Compressor",
    "Air compressors provide compressed air for starting and control. Cooling, lubrication, moisture separation, receiver drains, pressure controls and safety devices are important."],

    ["Fuel Oil Purifier",
    "A centrifugal purifier separates water and solids from fuel. Separation depends on temperature, flow, fluid characteristics, separator setup and equipment condition."],

    ["Generator",
    "A diesel generator combines a prime mover and alternator. The governor regulates speed and frequency. The AVR controls excitation and voltage."],

    ["Hydraulic System",
    "Hydraulic systems transmit power using pressurized fluid. Components include reservoirs, pumps, valves, actuators, filters and relief valves. Cleanliness, pressure, flow and temperature are important."],

    ["Auxiliary Boiler",
    "Boilers produce steam. Water level, combustion, feedwater, flame safeguard, pressure controls and safety valves require close monitoring."],

    ["Heat Exchanger",
    "Heat exchangers transfer energy between fluids. Fouling, flow, leakage, pressure drop and temperature differences influence performance."],

    ["Electrical Protection",
    "Protection systems detect electrical abnormalities and isolate equipment as required. Never bypass protective devices without authorized procedures."]
];

function studyNotes() {
    return `
    <h2>Study Notes</h2>
    <div class="grid">
        ${notesData.map((n, i) =>
            card(n[0], button("Read", `openNote(${i})`))
        ).join("")}
    </div>
    <div id="note-detail"></div>
    `;
}

function openNote(i) {
    document.getElementById("note-detail").innerHTML =
        card(notesData[i][0], `<p>${notesData[i][1]}</p>`);
}

/* ==========================================================
   PROGRESS
   ========================================================== */

function cadetProgress() {
    return `
    <h2>Cadet Progress</h2>

    <div class="grid">
        ${statistic("XP", xp)}
        ${statistic("Solved Cases", completedCases.length)}
        ${statistic("Simulator Tasks", completedTasks.length)}
        ${statistic("Best Exam", bestExam + "%")}
    </div>

    ${card("Training Progress", `
        <p>Machinery Detective: ${completedCases.length}/${cases.length}</p>
        <p>Simulator tasks: ${completedTasks.length}/${simTasks.length}</p>
        <p>Best examination result: ${bestExam}%</p>
        <p>XP: ${xp}</p>
        ${button("Reset Progress", "resetProgress()", "danger")}
    `)}
    `;
}

function resetProgress() {
    if (!confirm("Reset all MARITIME SIM progress stored in this browser?")) return;

    Object.values(STORAGE).forEach(key => localStorage.removeItem(key));

    xp = 0;
    completedCases = [];
    completedTasks = [];
    bestExam = 0;
    simulator = {};

    showPage("progress");
}

/* ==========================================================
   SHIPBOARD GUIDE
   ========================================================== */

const guideData = [
    ["Joining a Vessel",
    "Review joining instructions, emergency duties, PPE, restricted areas, muster stations, reporting lines and familiarization checklist."],

    ["Engine Room Watch",
    "Follow standing orders, record readings, inspect machinery, respond to alarms and report abnormal conditions promptly."],

    ["Watch Handover",
    "Communicate machinery status, alarms, tank levels, ongoing work, running and standby machinery, permits and unusual conditions."],

    ["Safety",
    "Use risk assessment, PPE, permits, isolation, lockout/tagout and toolbox talks as required. Never work beyond your competence."],

    ["Communication",
    "Use clear communication, confirm instructions and report changes through the ship's procedures."],

    ["Professional Conduct",
    "Respect crew, maintain cleanliness, follow instructions, protect the environment and keep accurate records."]
];

function shipboardGuide() {
    return `
    <h2>Shipboard Guide</h2>

    <div class="grid">
        ${guideData.map((g, i) =>
            card(g[0], button("Read", `openGuide(${i})`))
        ).join("")}
    </div>

    <div id="guide-detail"></div>
    `;
}

function openGuide(i) {
    document.getElementById("guide-detail").innerHTML =
        card(guideData[i][0], `<p>${guideData[i][1]}</p>`);
}

/* ==========================================================
   INTERACTIVE ENGINE ROOM
   ========================================================== */

const equipmentData = {
    mainEngine: {
        name: "Main Engine",
        description: "Main propulsion machinery converts fuel energy into mechanical power to drive the propeller.",
        components: ["Cylinder", "Piston", "Connecting rod", "Crankshaft", "Fuel system", "Cooling system", "Lubrication system", "Turbocharger"],
        parameters: ["RPM", "Load", "Exhaust temperature", "Lubricating oil pressure", "Cooling temperature"]
    },

    generator: {
        name: "Auxiliary Generator",
        description: "The generator supplies electrical power to shipboard electrical loads.",
        components: ["Diesel engine", "Alternator", "Governor", "AVR", "Breaker", "Protection devices"],
        parameters: ["Frequency", "Voltage", "Current", "Load", "Oil pressure"]
    },

    pump: {
        name: "Centrifugal Pump",
        description: "A centrifugal pump converts rotational energy into fluid pressure and flow.",
        components: ["Impeller", "Casing", "Shaft", "Bearings", "Seal", "Suction", "Discharge"],
        parameters: ["Suction pressure", "Discharge pressure", "Flow", "RPM", "Temperature"]
    },

    purifier: {
        name: "Fuel Oil Purifier",
        description: "A centrifugal separator removes water and solids from fuel.",
        components: ["Bowl", "Disc stack", "Feed", "Water seal", "Discharge", "Control"],
        parameters: ["Feed temperature", "Feed rate", "Separation", "Discharge"]
    },

    fwg: {
        name: "Freshwater Generator",
        description: "A freshwater generator evaporates seawater and condenses vapour under operating conditions.",
        components: ["Evaporator", "Condenser", "Ejector", "Demister", "Salinometer", "Feed"],
        parameters: ["Vacuum", "Temperature", "Salinity", "Production"]
    },

    compressor: {
        name: "Air Compressor",
        description: "The air compressor supplies compressed air to receivers and distribution systems.",
        components: ["Compression stages", "Coolers", "Separator", "Receiver", "Drain", "Safety valve"],
        parameters: ["Pressure", "Temperature", "Load", "Recovery"]
    },

    boiler: {
        name: "Auxiliary Boiler",
        description: "The auxiliary boiler generates steam for heating and shipboard services.",
        components: ["Drum", "Burner", "Feed pump", "Controls", "Flame safeguard", "Safety valves"],
        parameters: ["Pressure", "Water level", "Temperature", "Combustion"]
    },

    hydraulic: {
        name: "Hydraulic Power Unit",
        description: "The hydraulic unit supplies fluid power to deck machinery and actuators.",
        components: ["Reservoir", "Pump", "Relief valve", "Directional valve", "Actuator", "Filter"],
        parameters: ["Pressure", "Flow", "Temperature", "Oil level"]
    }
};

const simulatorSystems = {
    cooling: {
        title: "Cooling Water System",
        flow: ["Sea Chest", "Strainer", "Pump", "Cooler", "Machinery", "Return"],
        valves: ["Sea chest valve", "Pump discharge valve", "Cooler valve"],
        faults: ["Strainer blockage", "Low flow", "Cooler fouling", "Air ingress"],
        description: "Cooling removes heat from machinery."
    },

    lubrication: {
        title: "Lubrication System",
        flow: ["Sump", "LO Pump", "Filter", "Cooler", "Bearings", "Return"],
        valves: ["Pump discharge", "Cooler valve"],
        faults: ["Low oil level", "Filter restriction", "High temperature", "Pump fault"],
        description: "Lubrication reduces friction and removes heat."
    },

    fuel: {
        title: "Fuel System",
        flow: ["Settling Tank", "Separator", "Service Tank", "Booster Pump", "Heater", "Engine"],
        valves: ["Tank outlet", "Booster discharge", "Fuel supply"],
        faults: ["Low supply pressure", "Filter restriction", "Separator fault", "Heating fault"],
        description: "Fuel conditioning supports combustion."
    },

    air: {
        title: "Compressed Air",
        flow: ["Compressor", "Cooler", "Separator", "Receiver", "Distribution"],
        valves: ["Compressor outlet", "Receiver outlet"],
        faults: ["Leakage", "High temperature", "Slow recovery", "Restriction"],
        description: "Compressed air supplies starting and service systems."
    },

    bilge: {
        title: "Bilge System",
        flow: ["Bilge Well", "Strainer", "Pump", "Approved Route"],
        valves: ["Bilge suction", "Pump discharge"],
        faults: ["Blocked suction", "Pump failure", "High level", "Air ingress"],
        description: "Bilge water requires proper handling and pollution prevention."
    },

    electrical: {
        title: "Electrical System",
        flow: ["Generator", "Breaker", "Busbar", "Distribution", "Loads"],
        valves: ["Breaker"],
        faults: ["Overload", "Low frequency", "Low voltage", "Prime mover issue"],
        description: "Generators supply and distribute shipboard electrical power."
    },

    fwg: {
        title: "Freshwater Generator",
        flow: ["Feed", "Evaporator", "Vapour", "Condenser", "Product Water"],
        valves: ["Feed valve", "Heating valve", "Product valve"],
        faults: ["Vacuum loss", "High salinity", "Low production", "Scaling"],
        description: "Evaporation and condensation produce freshwater."
    },

    hydraulic: {
        title: "Hydraulic System",
        flow: ["Reservoir", "Pump", "Pressure Control", "Directional Valve", "Actuator", "Return"],
        valves: ["Pump outlet", "Directional valve"],
        faults: ["Low pressure", "Leakage", "Slow actuator", "High temperature"],
        description: "Hydraulic fluid transmits power to actuators."
    }
};

function ensureSimulator() {
    if (!simulator.systems) simulator.systems = {};

    if (!simulator.systems[currentSystem]) {
        simulator.systems[currentSystem] = {
            pump: false,
            valves: {},
            fault: "",
            heat: false,
            load: 0,
            level: 75,
            pressure: 0,
            temperature: 30,
            flow: false,
            alarm: false,
            breaker: false,
            salinity: 2,
            vacuum: 0
        };
    }

    return simulator.systems[currentSystem];
}

function currentSim() {
    return ensureSimulator();
}

function saveSimulator() {
    saveData(STORAGE.sim, simulator);
}

function interactiveEngineRoom() {
    ensureSimulator();

    const s = currentSim();
    const system = simulatorSystems[currentSystem];

    return `
    <h2>Interactive Engine Room</h2>

    <p>Operate simplified machinery controls, trace flow, inspect simulated indicators and complete operating challenges.</p>

    <section class="card">
        <label><strong>Selected system</strong></label>
        <select onchange="changeSimSystem(this.value)">
            ${Object.keys(simulatorSystems).map(k =>
                `<option value="${k}" ${k === currentSystem ? "selected" : ""}>
                    ${simulatorSystems[k].title}
                </option>`
            ).join("")}
        </select>
    </section>

    <div class="sim-layout">

        <section class="card">
            <h3>${system.title}</h3>
            <p>${system.description}</p>

            <div class="flow-map">
                ${system.flow.map((node, i) => `
                    <div class="flow-node ${s.flow ? "flow-active" : ""}"
                        onclick="inspectFlowNode(${i})">
                        ${node}
                    </div>
                    ${i < system.flow.length - 1 ? `<div class="flow-arrow">↓</div>` : ""}
                `).join("")}
            </div>

            <div id="flow-detail"></div>

            <h3>System Controls</h3>

            <div class="sim-control-grid">
                ${button(s.pump ? "Stop Pump" : "Start Pump", "toggleSimPump()")}
                ${system.valves.map((v, i) =>
                    button((s.valves[i] ? "Close " : "Open ") + v,
                        `toggleSimValve(${i})`)
                ).join("")}
                ${currentSystem === "fwg" ? button(s.heat ? "Disable Heating" : "Enable Heating", "toggleSimHeat()") : ""}
                ${currentSystem === "electrical" ? button(s.breaker ? "Open Breaker" : "Close Breaker", "toggleSimBreaker()") : ""}
                ${button("Reset System", "resetSimulatorSystem()")}
            </div>

            <h3>Operating Parameters</h3>

            <div class="grid">
                ${statistic("Pressure", s.pressure.toFixed(1) + " bar")}
                ${statistic("Temperature", s.temperature.toFixed(1) + " °C")}
                ${statistic("Level", s.level + "%")}
                ${statistic("Flow", s.flow ? "ACTIVE" : "STOPPED")}
                ${statistic("Alarm", s.alarm ? "ACTIVE" : "NORMAL")}
                ${currentSystem === "fwg" ? statistic("Salinity", s.salinity.toFixed(1) + " ppm") : ""}
                ${currentSystem === "fwg" ? statistic("Vacuum", s.vacuum.toFixed(1) + " kPa") : ""}
            </div>

            <h3>Fault Simulation</h3>

            <select id="faultInput">
                <option value="">Normal Condition</option>
                ${system.faults.map((f, i) => `<option value="${i}">${f}</option>`).join("")}
            </select>

            ${button("Apply Fault", "applySimulatorFault()")}
            ${button("Clear Fault", "clearSimulatorFault()")}

            <div id="sim-fault-status"></div>
        </section>

        <section class="card">
            <h3>Machinery Space</h3>

            <div class="machinery-board">
                <div class="board-label">ENGINE ROOM EQUIPMENT</div>

                ${Object.keys(equipmentData).map(k =>
                    `<button class="equipment-tile"
                        onclick="selectSimEquipment('${k}')">
                        <strong>${equipmentData[k].name}</strong>
                        <small>Inspect equipment</small>
                    </button>`
                ).join("")}
            </div>

            <div id="equipment-panel">
                ${renderEquipment()}
            </div>

            <h3>Operating Challenge</h3>
            <div id="sim-task">${renderSimulatorTask()}</div>

            <h3>Event Log</h3>
            <div class="event-log">
                ${simulatorLog.slice(-15).reverse().map(x => `<p>${escapeHTML(x)}</p>`).join("") || "No events recorded."}
            </div>
        </section>

    </div>

    <div class="card">
        <h3>Simulator Limitations</h3>
        <p>This simulator uses simplified state changes. It does not calculate actual pump curves, pressure losses, machinery dynamics, protection coordination or real equipment behaviour. Use shipboard procedures and maker manuals for actual operation.</p>
    </div>
    `;
}

function renderEquipment() {
    const e = equipmentData[currentEquipment];

    return `
        <section class="card">
            <h3>${e.name}</h3>
            <p>${e.description}</p>

            <h4>Components</h4>
            <ul>${e.components.map(x => `<li>${x}</li>`).join("")}</ul>

            <h4>Parameters</h4>
            <ul>${e.parameters.map(x => `<li>${x}</li>`).join("")}</ul>
        </section>
    `;
}

function selectSimEquipment(key) {
    currentEquipment = key;

    const panel = document.getElementById("equipment-panel");
    if (panel) panel.innerHTML = renderEquipment();
}

function changeSimSystem(key) {
    currentSystem = key;
    showPage("engineRoom");
}

function addSimLog(message) {
    simulatorLog.push(new Date().toLocaleTimeString() + " | " + message);

    if (simulatorLog.length > 40) simulatorLog.shift();
}

function toggleSimPump() {
    const s = currentSim();
    s.pump = !s.pump;

    addSimLog(s.pump ? "Pump start command" : "Pump stop command");

    updateSimulator();
}

function toggleSimValve(index) {
    const s = currentSim();
    s.valves[index] = !s.valves[index];

    addSimLog((s.valves[index] ? "Valve opened" : "Valve closed") + " | Valve " + index);

    updateSimulator();
}

function toggleSimHeat() {
    const s = currentSim();
    s.heat = !s.heat;

    addSimLog(s.heat ? "Heating enabled" : "Heating disabled");

    updateSimulator();
}

function toggleSimBreaker() {
    const s = currentSim();
    s.breaker = !s.breaker;

    addSimLog(s.breaker ? "Simulated breaker closed" : "Simulated breaker opened");

    updateSimulator();
}

function applySimulatorFault() {
    const value = document.getElementById("faultInput").value;
    currentSim().fault = value;

    const system = simulatorSystems[currentSystem];
    const faultText = value === "" ? "Normal condition" : system.faults[value];

    addSimLog("Fault applied | " + faultText);

    updateSimulator();
}

function clearSimulatorFault() {
    currentSim().fault = "";

    addSimLog("Fault cleared");

    updateSimulator();
}

function resetSimulatorSystem() {
    simulator.systems[currentSystem] = {
        pump: false,
        valves: {},
        fault: "",
        heat: false,
        load: 0,
        level: 75,
        pressure: 0,
        temperature: 30,
        flow: false,
        alarm: false,
        breaker: false,
        salinity: 2,
        vacuum: 0
    };

    addSimLog("Selected system reset");

    updateSimulator();
}

function inspectFlowNode(index) {
    const node = simulatorSystems[currentSystem].flow[index];

    const details = document.getElementById("flow-detail");

    if (details) {
        details.innerHTML = `
            <div class="result-box">
                <h4>${node}</h4>
                <p>Selected component in the simulated system flow.</p>
            </div>
        `;
    }
}

function simulateSystem() {
    const s = currentSim();
    const system = simulatorSystems[currentSystem];

    const openValves = Object.values(s.valves).some(Boolean);

    let flow = s.pump && (system.valves.length === 0 || openValves);

    if (currentSystem === "fwg") {
        flow = s.pump && openValves && s.heat;
    }

    if (currentSystem === "electrical") {
        flow = s.pump && s.breaker;
    }

    if (s.fault === "0") flow = false;

    s.flow = flow;

    if (flow) {
        s.pressure = Math.min(10, s.pressure + 0.2);
        s.temperature = Math.max(25, s.temperature - 0.1);
    } else {
        s.pressure = Math.max(0, s.pressure - 0.1);
        s.temperature += 0.1;
    }

    if (s.fault === "1") {
        s.pressure = Math.max(0, s.pressure - 0.5);
        s.temperature += 0.4;
    }

    if (s.fault === "2") {
        s.temperature += 0.6;
    }

    if (currentSystem === "fwg") {
        s.vacuum = flow ? Math.min(70, s.vacuum + 0.5) : Math.max(0, s.vacuum - 0.5);
        s.salinity = s.fault === "1" ? 15 : Math.max(1, s.salinity);
    }

    s.alarm = Boolean(s.fault) || (s.pump && !s.flow);

    saveSimulator();
}

function updateSimulator() {
    simulateSystem();

    const box = document.getElementById("app");
    if (box) box.innerHTML = interactiveEngineRoom();
}

/* ==========================================================
   SIMULATOR TASKS
   ========================================================== */

const simTasks = [
    {
        title: "Cooling Circuit Line-Up",
        system: "cooling",
        description: "Establish the simulated cooling flow path and start the pump.",
        check: s => s.pump && s.flow,
        hint: "Open a simulated valve and start the pump."
    },

    {
        title: "Cooling Fault Assessment",
        system: "cooling",
        description: "Apply a fault and identify inspection priorities.",
        check: s => s.fault !== "",
        hint: "Apply a fault using the fault selector."
    },

    {
        title: "Compressed Air Readiness",
        system: "air",
        description: "Establish simulated compressor operation and flow.",
        check: s => s.pump && s.flow,
        hint: "Start the compressor and open a simulated flow path."
    },

    {
        title: "Freshwater Generator",
        system: "fwg",
        description: "Establish a simulated flow path and heating condition.",
        check: s => s.pump && s.flow && s.heat,
        hint: "Open a valve, start the pump and enable heating."
    },

    {
        title: "Hydraulic Power",
        system: "hydraulic",
        description: "Establish the simulated hydraulic flow path.",
        check: s => s.pump && s.flow,
        hint: "Start the pump and open a simulated valve."
    },

    {
        title: "Bilge Handling",
        system: "bilge",
        description: "Establish a simulated bilge pump flow condition.",
        check: s => s.pump && s.flow,
        hint: "Start the pump and open the simulated line-up."
    },

    {
        title: "Electrical Generation",
        system: "electrical",
        description: "Start the simulated generator and establish a breaker connection.",
        check: s => s.pump && s.flow && s.breaker,
        hint: "Start the simulated generator and close the simulated breaker."
    },

    {
        title: "Lubrication Circuit",
        system: "lubrication",
        description: "Establish a simulated lubrication flow condition.",
        check: s => s.pump && s.flow,
        hint: "Open a simulated valve and start the pump."
    },

    {
        title: "Fault Investigation",
        system: null,
        description: "Apply a fault to the selected simulator system.",
        check: s => s.fault !== "",
        hint: "Select a fault and apply it."
    },

    {
        title: "System Restoration",
        system: null,
        description: "Clear the fault and restore the simulator to a stopped state.",
        check: s => s.fault === "" && !s.pump,
        hint: "Clear the fault and stop the pump."
    },

    {
        title: "Flow Tracing",
        system: null,
        description: "Study the system flow path and identify its components.",
        check: s => true,
        hint: "Review the displayed flow diagram."
    },

    {
        title: "Alarm Response",
        system: null,
        description: "Apply a fault and review the simulated alarm response.",
        check: s => s.alarm,
        hint: "Apply a simulated fault."
    }
];

function renderSimulatorTask() {
    const task = simTasks[currentTask % simTasks.length];

    return `
        <small>Task ${currentTask + 1}/${simTasks.length}</small>
        <h4>${task.title}</h4>
        <p>${task.description}</p>
        <p><em>${task.hint}</em></p>

        <div class="toolbar">
            ${button("Check Task", "checkSimulatorTask()")}
            ${button("Next Task", "nextSimulatorTask()")}
        </div>

        <div id="task-feedback"></div>
    `;
}

function checkSimulatorTask() {
    const task = simTasks[currentTask % simTasks.length];
    const s = currentSim();

    const success = task.check(s);

    const feedback = document.getElementById("task-feedback");

    if (feedback) {
        feedback.innerHTML = `
            <div class="result-box">
                <h4>${success ? "Task condition met" : "Task incomplete"}</h4>
                <p>${success
                    ? "The simulated conditions meet the task objective. Review the machinery operating concept."
                    : "The current simulator conditions do not meet the objective. Review the instructions and controls."}
                </p>
            </div>
        `;
    }

    if (success && !completedTasks.includes(currentTask)) {
        completedTasks.push(currentTask);
        saveData(STORAGE.tasks, completedTasks);
        awardXP(15, "Simulator task");
    }
}

function nextSimulatorTask() {
    currentTask = (currentTask + 1) % simTasks.length;

    const task = simTasks[currentTask];

    if (task.system && task.system !== currentSystem) {
        currentSystem = task.system;
    }

    showPage("engineRoom");
}

/* ==========================================================
   STYLING
   ========================================================== */

function addSimulatorStyle() {
    if (document.getElementById("maritime-sim-style")) return;

    const style = document.createElement("style");
    style.id = "maritime-sim-style";

    style.textContent = `
        .sim-layout {
            display:grid;
            grid-template-columns:minmax(0,1fr) minmax(0,1fr);
            gap:16px;
        }

        .grid {
            display:grid;
            grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
            gap:12px;
        }

        .card, .stat-card {
            border:1px solid rgba(128,128,128,.4);
            border-radius:12px;
            padding:14px;
            margin:10px 0;
        }

        .stat-card h2 {
            margin:8px 0;
        }

        .hero {
            border:1px solid rgba(128,128,128,.4);
            border-radius:14px;
            padding:20px;
            margin-bottom:20px;
        }

        .choice-btn {
            display:block;
            width:100%;
            text-align:left;
            padding:12px;
            margin:8px 0;
        }

        .exam-choice {
            display:block;
            border:1px solid rgba(128,128,128,.4);
            border-radius:8px;
            padding:10px;
            margin:6px 0;
        }

        .exam-choice input {
            margin-right:8px;
        }

        .flow-map {
            display:flex;
            flex-direction:column;
            align-items:center;
            gap:8px;
            padding:14px;
        }

        .flow-node {
            border:2px solid #5b88a8;
            border-radius:10px;
            padding:12px;
            min-width:180px;
            text-align:center;
            cursor:pointer;
        }

        .flow-node.flow-active {
            border-color:#24a06b;
            background:rgba(40,180,100,.12);
        }

        .flow-arrow {
            font-size:22px;
        }

        .machinery-board {
            display:grid;
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:8px;
            border:1px solid rgba(128,128,128,.5);
            border-radius:12px;
            padding:12px;
        }

        .board-label {
            grid-column:1/-1;
            text-align:center;
            font-weight:bold;
            padding:8px;
        }

        .equipment-tile {
            display:flex;
            flex-direction:column;
            gap:5px;
            padding:12px;
            min-height:75px;
        }

        .equipment-tile small {
            opacity:.7;
        }

        .sim-control-grid, .toolbar {
            display:flex;
            flex-wrap:wrap;
            gap:8px;
            margin:10px 0;
        }

        .event-log {
            max-height:220px;
            overflow:auto;
            border:1px solid rgba(128,128,128,.4);
            border-radius:8px;
            padding:10px;
        }

        .result-box {
            border:1px solid rgba(80,140,180,.7);
            border-radius:10px;
            padding:12px;
            margin:12px 0;
        }

        #ms-toast {
            position:fixed;
            bottom:20px;
            right:20px;
            z-index:99999;
            background:#222;
            color:#fff;
            padding:12px 18px;
            border-radius:10px;
            display:none;
        }

        input, select {
            max-width:100%;
            box-sizing:border-box;
            margin:5px 0;
        }

        @media(max-width:850px) {
            .sim-layout {
                grid-template-columns:1fr;
            }
        }
    `;

    document.head.appendChild(style);
}

/* ==========================================================
   INITIALIZATION
   ========================================================== */

function initializeMaritimeSim() {
    if (!app) {
        console.error("MARITIME SIM: app container was not found.");
        return;
    }

    addSimulatorStyle();

    setupNavigation();

    if (!document.getElementById("ms-toast")) {
        const toast = document.createElement("div");
        toast.id = "ms-toast";
        document.body.appendChild(toast);
    }

    showPage("dashboard");
}

/* ==========================================================
   GLOBAL FUNCTIONS FOR HTML BUTTONS
   ========================================================== */

window.showPage = showPage;
window.openSystem = openSystem;
window.answerCase = answerCase;
window.nextCase = nextCase;
window.answerQuiz = answerQuiz;
window.nextQuiz = nextQuiz;
window.startExam = startExam;
window.setExamAnswer = setExamAnswer;
window.gradeExam = gradeExam;
window.calcPressure = calcPressure;
window.calcHydraulic = calcHydraulic;
window.calcElectrical = calcElectrical;
window.calcTemperature = calcTemperature;
window.calcRPM = calcRPM;
window.calcFlow = calcFlow;
window.calcPower = calcPower;
window.openNote = openNote;
window.resetProgress = resetProgress;
window.openGuide = openGuide;
window.selectSimEquipment = selectSimEquipment;
window.changeSimSystem = changeSimSystem;
window.toggleSimPump = toggleSimPump;
window.toggleSimValve = toggleSimValve;
window.toggleSimHeat = toggleSimHeat;
window.toggleSimBreaker = toggleSimBreaker;
window.applySimulatorFault = applySimulatorFault;
window.clearSimulatorFault = clearSimulatorFault;
window.resetSimulatorSystem = resetSimulatorSystem;
window.inspectFlowNode = inspectFlowNode;
window.checkSimulatorTask = checkSimulatorTask;
window.nextSimulatorTask = nextSimulatorTask;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMaritimeSim);
} else {
    initializeMaritimeSim();
}