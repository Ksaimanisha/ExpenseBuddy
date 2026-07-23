# Smart Expense Tracking System - Project Document

## 🔹 PART 1: INTRODUCTION

### 1. Introduction to the Expense Tracking System
*   **What is an expense tracking system?**
    *   An expense tracking system is a digital tool designed to help individuals monitor where they spend their money.
    *   It records daily, weekly, or monthly expenses and compares them against a user's income.
    *   The system acts like a personal digital diary for all financial activities.
*   **What does this application do?**
    *   This application allows users to easily log their income and expenses in one centralized place.
    *   It offers an automated way to read paper receipts using a camera and extract the total amount spent.
    *   It groups expenses into categories (like food, travel, or bills) automatically using smart technology.
    *   It warns users immediately when they are spending more money than their planned budget.
    *   It lets users download a full summary of their spending in PDF or CSV format.
*   **Who will use this system?**
    *   Students who need to manage their monthly pocket money or part-time job earnings.
    *   Working professionals who want to track their daily expenditures and save for the future.
    *   Small business owners or freelancers who need a simple way to track costs without complex accounting software.
    *   Anyone who struggles to remember where their money went at the end of the month.

### 2. Reason for Choosing This Project
*   **Real-life problems faced by users**
    *   People often forget small daily purchases, which add up to a large amount over time.
    *   Keeping paper receipts is messy, and receipts often get lost or fade away.
    *   Calculating total monthly spending using a calculator and notebook is slow and boring.
    *   Users usually do not realize they are overspending until their bank balance is almost zero.
*   **Why this system is important**
    *   It replaces outdated pen-and-paper tracking with a smart, mobile-friendly online system.
    *   It helps people build better financial habits by showing clear pictures and charts of their spending.
    *   The use of smart technology (like automatic receipt reading) saves users a lot of time and effort.
    *   It gives a sense of security and control over personal finances, reducing money-related stress.

### 3. Problem Statement
*   **Clearly define the problem in detail**
    *   Many individuals do not have a clear understanding of their daily financial habits.
    *   Tracking expenses manually relies entirely on human memory, which often leads to missing or incorrect entries.
    *   When manual tracking becomes too difficult, people simply stop doing it, leading to poor financial management.
*   **What issues exist in current methods?**
    *   Manual methods (diaries or basic spreadsheets) require a lot of manual data entry for every single purchase.
    *   Current methods lack automated warnings when a user is spending too much money.
    *   They do not offer instant, visual graphs to show which category (e.g., shopping, food) is draining the most money.

### 4. Aim and Objectives
*   **Main aim of the project**
    *   To develop an intelligent, easy-to-use web application that automates the process of recording, categorizing, and analyzing personal expenses.
*   **List of clear objectives**
    *   To build a secure login and registration system to protect user's private financial data.
    *   To develop a receipt scanning feature that automatically reads the total amount from a picture of a receipt.
    *   To create interactive charts and graphs that give a visual summary of spending habits.
    *   To implement an AI chat assistant that can answer basic questions about the user's spending data.
    *   To provide an alert system that notifies the user when they cross their set budget limit.
    *   To allow users to export their financial data easily into PDF or Excel (CSV) files.

### 5. Scope of the System
*   **Where this system can be used**
    *   It can be used on any modern web browser on a laptop, desktop, or mobile device.
    *   It is suitable for home use, personal use on the go, or minimal business tracking.
*   **Who can benefit from it**
    *   Individuals aiming to save money for specific goals like buying a car or paying for education.
    *   Families trying to manage their combined household budget efficiently.
*   **Limitations**
    *   The system requires an active internet connection to work, as it is a web-based application.
    *   The receipt scanning accuracy depends on the quality of the image uploaded by the user.
    *   It is not a replacement for professional, large-scale company accounting software.

### 6. Summary of the Project
*   **Overall idea of the system in simple words**
    *   The Smart Expense Tracking System is a digital financial assistant.
    *   It aims to take the hard work out of managing money by letting users quickly enter expenses or scan receipts.
    *   The system then organizes this information, shows simple daily or monthly charts, and gently warns the user if they are spending too fast.
    *   Ultimately, it gives the user complete visibility and control over their money without requiring any accounting knowledge.

## 🔹 PART 2: ONLINE EXPENSE TRACKING SYSTEM

### 1. Introduction to the Online System
*   **What makes this system "online"?**
    *   The application lives on the internet and does not need to be installed strictly on one computer.
    *   It stores data securely in a cloud database rather than on a local hard drive.
    *   Users can log in from any device with a web browser to see their latest, up-to-date financial data.

### 2. How the System Works
*   **User input Phase**
    *   The user creates an account and logs into the secure dashboard.
    *   The user sets a monthly budget limit (e.g., 10,000 Rupees).
    *   The user inputs an expense by either typing the details manually or uploading a picture of a receipt.
*   **Processing Phase**
    *   If a picture is uploaded, the system uses OCR (Optical Character Recognition) technology to read the numbers and find the total amount.
    *   The system uses machine learning rules to guess the category of the purchase (e.g., assigning a restaurant bill to the "Food" category).
    *   The system checks the new total spent against the monthly budget limit.
*   **Storage Phase**
    *   The newly processed expense is securely saved into the database, linked exclusively to that specific user.
*   **Output Phase**
    *   The dashboard instantly updates its graphs (Pie charts, Bar charts) to include the new expense.
    *   If the user has spent too much, a warning message (alert) pops up on the screen immediately.
    *   The user can choose to download a PDF report containing all processed monthly data.

### 3. Benefits of the System
*   **Time-saving**
    *   Uploading a receipt is much faster than typing every single item and calculating the total mentally.
*   **Accuracy**
    *   Computers calculate totals and draw charts without mathematical errors.
*   **Ease of use**
    *   The screen is designed to be visually clean and simple so anyone can understand it instantly.
*   **Smart Automation**
    *   The AI assistant can answer questions instantly, saving the user from searching through lists of past transactions.

## 🔹 PART 3: REQUIREMENT ANALYSIS

### 1. Introduction
*   **What is requirement analysis?**
    *   It is the process of deciding exactly what the project needs to be successful before starting to build it.
    *   It involves checking if the project is possible to make and defining the exact rules the system must follow.

### 2. Feasibility Study
*   **Technical Feasibility**
    *   The system is highly technically feasible using modern tools.
    *   We use React for the frontend to make the website fast and responsive.
    *   We use Node.js and Python on the backend because they are reliable for handling web requests and artificial intelligence tasks.
    *   Tesseract OCR is a proven tool for reading text from images, making the scanning feature possible.
*   **Operational Feasibility**
    *   The system is designed to be very easy for end-users to operate.
    *   The user interface is simple; all buttons and charts are clearly labeled.
    *   Users do not need special training to use it; if they can use basic websites, they can use this system perfectly.
*   **Economical Feasibility**
    *   The project is highly cost-effective to develop for a student.
    *   We are using open-source (free) technologies like React, Node.js, and Python.
    *   The database (MongoDB) offers free tiers suitable for student-level projects, requiring virtually zero money to build and test.
*   **Legal Feasibility**
    *   The system protects user data using encrypted passwords and secure digital tokens.
    *   It securely handles personal financial data and avoids connecting to real bank login pages, thereby preventing legal conflicts regarding strict banking regulations.

### 3. System Implementation Requirements
*   **Functional Requirements**
    *   The system must allow a user to securely register and log in with a username and password.
    *   The system must allow a user to manually add, edit, or delete an expense record.
    *   The system must process an uploaded image of a receipt and extract the total amount successfully.
    *   The system must generate visual data charts showing income versus expenses.
    *   The system must allow downloading of detailed expense reports in PDF and CSV format.
    *   The system must warn the user if a new expense causes them to exceed their set budget limit.
*   **Non-Functional Requirements**
    *   The system must be secure; one user must not be able to view another user's financial data.
    *   The website must load quickly and operate smoothly without crashing during use.
    *   The graphical screens must be visually appealing and adapt seamlessly to different screen sizes.
    *   Password data must be safely hashed (encrypted) before saving into the database.
*   **Hardware Requirements**
    *   A computer, laptop, or mobile phone with a stable internet connection.
    *   A minimum of 4GB RAM is recommended on the user's device for smooth browsing.
    *   A camera on the device (if the user wishes to upload live pictures of receipts).
*   **Software Requirements**
    *   An operating system such as Windows, macOS, or Linux.
    *   A modern web browser like Google Chrome, Mozilla Firefox, or Safari.
    *   For the server side, Node.js, Python, MongoDB, and Tesseract OCR modules must be installed.

## 🔹 PART 4: EXISTING SYSTEM

### 1. Introduction
*   **How people currently manage expenses**
    *   Many people write down their daily expenses in a physical pocket diary or notebook.
    *   Some people use basic spreadsheets like Microsoft Excel or Google Sheets.
    *   Others try to simply remember their spending or look at their bank statements at the very end of the month.

### 2. Problems in Existing System
*   **Manual errors**
    *   When writing things down, it is very easy to miscalculate totals or write the wrong numbers accidentally.
*   **Time-consuming**
    *   Typing everything into a spreadsheet line-by-line takes a large amount of time and patience.
*   **Lack of tracking**
    *   Paper diaries are easily misplaced, stolen, or damaged, leading to a complete loss of tracking records.
*   **No analytics**
    *   A physical diary cannot automatically draw a chart to show you spent a specific percentage of your money on food.
*   **No active alerts**
    *   A notebook or a simple Excel sheet will not send you an immediate, pop-up warning when you begin to overspend.

## 🔹 PART 5: PROPOSED SYSTEM

### 1. Introduction
*   **What is the proposed system?**
    *   The proposed system is the "Smart Expense Tracking System" being developed in this project.
    *   It is an intelligent, web-based software application deliberately designed to solve and overcome all the flaws of the existing manual methods.

### 2. Advantages of Proposed System
*   **Compare with existing system**
    *   Unlike physical diaries that can be easily lost, this system securely stores all data in the cloud.
    *   Unlike plain Excel sheets that require manual math calculations, this system computes and categorizes everything instantly.
    *   Unlike traditional tracking where users read their own receipts, this system uses OCR text-reading technology to assist them.
*   **Show improvements clearly**
    *   Data entry speed is improved dramatically through automated receipt reading.
    *   User understanding of personal money is enhanced through beautiful, easy-to-read pie and bar charts.
    *   Personal financial discipline is greatly improved through strict, automatic budget alerts that warn the user in real-time.

### 3. Specifications of Proposed System
*   **Key features**
    *   Secure User Authentication System (Login/Signup).
    *   Intelligent Document Scanning (Optical Character Recognition).
    *   Interactive Data Analytics and Chart Dashboard.
    *   Automated Budget Monitoring and Limiter Alerts.
    *   Conversational AI Chatbot for Financial Queries.
    *   One-click Report Downloading (PDF and CSV formats).
*   **System capabilities**
    *   Our system is capable of securely handling account data for multiple users at the same time.
    *   It is capable of automatically extracting purchase amounts from clear receipt images.
    *   It is capable of safely generating dynamic visual graphics representing hundreds of financial transactions without slowing down.
*   **How it solves the problems**
    *   By completely automating all mathematical calculations, it removes the problem of manual human errors.
    *   By allowing direct image uploads, it completely transforms a time-consuming typing chore into a fast, simple action.
    *   By sending direct budget alerts to the screen, it actively stops users from overspending, which directly improves their overall financial health.

## 🔹 PART 6: SYSTEM DESIGN

### 1. Level 0 Data Flow Diagram (Context Diagram)
The Level 0 Data Flow Diagram, also known as a Context Diagram, provides a high-level overview of the Smart Expense Tracking System. It illustrates the entire system as a single central process interacting with external entities.

*   **Central Process:**
    *   **0.0 Smart Expense Tracking System:** This is the core application taking inputs, processing them, and generating outputs.
*   **External Entities & Data Flows:**
    *   **User:** The primary actor interacting with the application.
        *   *Data Inputs:* Login Credentials, Expense Data, Receipts, Chat Prompts.
        *   *Data Outputs:* Dashboard, Alerts, Reports, Chat Responses.
    *   **OCR Service:** An external service responsible for text extraction from images.
        *   *Data Inputs:* Receipt Image.
        *   *Data Outputs:* Extracted Text Data.
    *   **AI Chatbot Service:** An external service that processes natural language queries related to financial data.
        *   *Data Inputs:* User Query + Financial Context.
        *   *Data Outputs:* Generated NLP Response.

### 2. Level 1 Data Flow Diagram
The Level 1 Data Flow Diagram breaks down the main system into its primary sub-processes, showing detailed data movement between internal processes, external entities, and data stores.

*   **Processes:**
    *   **1.0 User Auth & Management:** Handles user registration and login. Validates credentials and generates authentication tokens.
    *   **2.0 Expense Management:** Processes new expense entries. It receives manual details and handles communication with the external OCR service for receipt images.
    *   **3.0 Budget & Alert Tracking:** Monitors user spending against defined limit rules. It queries total expenses and triggers alerts if budget limits are exceeded.
    *   **4.0 Reporting & Analytics:** Processes raw expense data to generate visual reports and analytical summaries based on user requests.
    *   **5.0 AI Chatbot Assistant:** Processes natural language financial queries using contextual data from expenses and budgets to provide intelligent insights.

*   **Data Stores:**
    *   **D1: User DB:** Securely stores user profile information and authentication data.
    *   **D2: Expense DB:** Central repository storing all processed and categorized expense records.
    *   **D3: Budget DB:** Stores user-defined budget rules and specific category spending limits.

*   **Key Data Flows:**
    *   *Authentication:* User provides **Credentials** to Process 1.0, which stores **User Data** in D1 and returns an **Auth Token**.
    *   *Expense Input:* User provides **Receipts, Manual Details** to Process 2.0. The process sends an **Image** to the External OCR Service and receives **Parsed Text**. The final detailed item is saved as **Expense Records** in D2.
    *   *Reporting:* User sends a **Report Request** to Process 4.0. The process retrieves **Filtered Data** from D2 and returns **Visual Reports** to the User.
    *   *Budget Rules & Alerts:* User sets **Category Limits** in Process 3.0, stored as **Budget rules** in D3. Process 3.0 also runs **Total expense queries** against D2. If excessive spending is detected, it sends **Over-budget Alerts** to the User.
    *   *Chatbot Interaction:* User sends a **Natural Language Query** to Process 5.0. It retrieves **Expense Context** (from D2) and **Budget Context** (from D3) to generate and return **Insights & Answers**.

### 3. Level 2 Data Flow Diagram (Expense Management)
The Level 2 Data Flow Diagram provides a detailed breakdown of Process 2.0 (Expense Management) from the Level 1 DFD. It illustrates the specific granular steps involved in adding, categorizing, scanning, and managing individual expenses.

*   **Sub-Processes:**
    *   **2.1 Add Expense:** Combines manual text inputs, parsed receipt data, and category selections to create and finalize a complete expense entry.
    *   **2.2 Scan Receipt:** Receives a receipt image from the user and delegates the image to the external OCR Service for text extraction.
    *   **2.3 Categorize Expense:** Allows the user to select or search for an appropriate spending category from the available list.
    *   **2.4 Edit/Delete Expense:** Handles user instructions to modify or entirely remove existing expense records from the database.

*   **Data Stores:**
    *   **D2: Expense DB:** The primary data store where finalized expense records (New Record) are saved or modified (Update/Remove Record).
    *   **D4: Category DB:** A specialized data store that maintains the master **Category List** available for assigning to expenses.

*   **Key Data Flows:**
    *   *Receipt Processing:* User provides a **Receipt Image** to Process 2.2. Process 2.2 sends an **Image File** to the OCR Service, receives **Extracted Text**, and forwards **Parsed Data** to Process 2.1.
    *   *Categorization Selection:* Process 2.3 retrieves a **Category List** from D4. The User uses **Select / Search** to pick an item, and Process 2.3 provides the chosen **Category ID** to Process 2.1 or Process 2.4.
    *   *Expense Creation:* Process 2.1 gathers **Manual details** from the User, **Parsed Data** from 2.2, and a **Category ID** from 2.3 to construct and save a **New Record** into D2.
    *   *Expense Modification:* The User submits **Modifications / Deletion ID** to Process 2.4. Combined with any updated **Category ID**, Process 2.4 executes an **Update/Remove Record** action on D2.
    *   *User Feedback:* Finally, D2 sends an **Updated Expense List** back to the User interface to confirm the changes have been saved.

### 4. Entity-Relationship (ER) Diagram
The Entity-Relationship (ER) diagram outlines the database structure and how different data entities within the system relate to one another.

*   **Entities & Attributes:**
    *   **User:** Represents the system's users. Attributes include `User_ID` (Primary Key), `Name`, `Email`, and `Password_Hash`.
    *   **Expense:** Represents individual spending records. Attributes include `Expense_ID` (Primary Key), `Amount`, `Date`, and `Description`.
    *   **Category:** Represents the classification of expenses (e.g., Food, Travel). Attributes include `Category_ID` (Primary Key), `Category_Name`, and `Type`.
    *   **Receipt:** Stores data about scanned receipt images. Attributes include `Receipt_ID` (Primary Key), `Image_URL`, `OCR_Extracted_Amount`, and `Upload_Date`.
    *   **Budget:** Represents spending limits set by the user. Attributes include `Budget_ID` (Primary Key), `Limit_Amount`, `Month_Year`, and a derived attribute `Total_Spent`.
    *   **Chat History:** Stores the interactions with the AI assistant. Attributes include `Message_ID` (Primary Key), `User_Prompt`, `AI_Response`, and `Timestamp`.

*   **Relationships:**
    *   **User - Logs - Expense (1:N):** A single User can log multiple Expenses, but each Expense record belongs to exactly one User.
    *   **User - Sets - Budget (1:1):** A User can set a Budget. The Budget is directly linked to an individual User.
    *   **User - Interacts With - Chat History (1:N):** A single User can have multiple chat message interactions over time with the AI Chatbot.
    *   **Expense - Belongs To - Category (N:1):** Multiple Expenses can belong to a single Category, but each Expense is assigned to only one Category.
    *   **Expense - Has - Receipt (1:0..1):** An Expense can optionally have one associated Receipt image attached to it as proof.

### 5. Use Case Diagram
The Use Case Diagram provides a high-level visual overview of the interactions between the user and the system's core functionalities. It illustrates what tasks the system is designed to perform from the user's perspective.

*   **Primary Actor:**
    *   **User:** The individual interacting with the "Smart Expense Tracking System".

*   **Primary Use Cases (Direct User Actions):**
    *   **Register / Login / Logout:** Allows the user to create an account, securely authenticate into the system, and terminate their session.
    *   **Add Expense:** Enables the user to submit new spending records into the database.
    *   **Edit / Delete Expense:** Allows the user to modify previously recorded expenses or permanently remove them.
    *   **View Reports & Analytics:** Gives the user access to visualized summaries, charts, and detailed data regarding their financial habits.
    *   **Set Budget Limits:** Lets the user establish maximum spending thresholds for specific time periods or categories.
    *   **Interact with AI Chatbot:** Allows the user to query their financial data using natural language to obtain intelligent insights.

*   **Extended / Included Use Cases (System Behaviors):**
    *   **Scan Receipt via OCR:** An optional, extended way to input data. It allows the system to automatically extract text and numbers from an uploaded photo of a receipt.
    *   **Categorize Expense:** An essential sub-step included whenever an expense is added, ensuring the spending is logged under a specific group (like Food or Transport).
    *   **Receive Budget Alerts:** A consequence directly connected to setting budget limits. The system will automatically trigger a warning if the defined spending limit is approached or exceeded.

### 6. Class Diagram
The Class Diagram outlines the static structure of the system by showing the system's core classes, their internal attributes, methods, and relationships.

*   **System Classes:**
    *   **User:** Represents a registered individual in the system.
        *   *Attributes:* `+userId`, `+name`, `+email`
        *   *Methods:* `+login()`, `+register()`
    *   **Expense:** Represents a monetary transaction made by the user.
        *   *Attributes:* `+expenseId`, `+amount`, `+date`
        *   *Methods:* `+add()`, `+delete()`
    *   **Budget:** Represents a financial limit configured by the user.
        *   *Attributes:* `+budgetId`, `+limit`
        *   *Methods:* `+checkLimit()`
    *   **Chatbot:** Represents the AI conversational interface.
        *   *Attributes:* None defined.
        *   *Methods:* `+askQuery()`, `+getResponse()`
    *   **Category:** Represents different groups for sorting expenses.
        *   *Attributes:* `+categoryId`, `+name`
        *   *Methods:* None defined.

*   **Class Relationships:**
    *   **User → Expense (adds):** A unidirectional association showing that the `User` instances create/add the `Expense` instances.
    *   **User → Budget (sets):** A unidirectional association depicting that the `User` establishes the `Budget` limits.
    *   **User → Chatbot (uses):** A unidirectional association indicating that the `User` utilizes the services of the `Chatbot`.
    *   **Expense → Category (belongs):** A unidirectional association showing that each `Expense` instance is linked (belongs) to a specific `Category` instance.

### 7. Sequence Diagram
The Sequence Diagram illustrates how different components and actors within the system interact with each other over time to complete specific functional scenarios, such as recording an expense or querying financial data.

*   **Lifelines (Participants):**
    *   **User:** The external end-user initiating the actions.
    *   **System:** The central application controller managing the primary workflow.
    *   **Expense:** The entity responsible for handling spending data operations.
    *   **Category:** The entity handling the assignment and grouping of expenses.
    *   **Budget:** The entity responsible for verifying and calculating spending limits.
    *   **Chatbot:** The conversational AI assistant interface.

*   **Scenario 1: Adding a New Expense**
    1.  The **User** initiates the process by sending an "Enter expense details" message to the **System**.
    2.  The **System** invokes the `addExpense()` command on the **Expense** entity.
    3.  The **Expense** entity acknowledges the action with an "Expense saved" return value back to the **System**.
    4.  The **System** then triggers `assignCategory()` on the **Category** entity to properly organize the new record.
    5.  The **Category** entity responds with a "Category assigned" confirmation message back to the **System**.
    6.  To ensure financial discipline, the **System** makes a `checkLimit()` request to the **Budget** entity.
    7.  The **Budget** entity calculates and returns the current "Limit status" back to the **System**.
    8.  Finally, the **System** outputs a "Show confirmation / alert" message back to the **User** to conclude the workflow.

*   **Scenario 2: Interacting with the AI Chatbot**
    1.  The **User** sends an "Ask query" message directly to the **Chatbot**.
    2.  In order to construct an answer, the **Chatbot** issues a "fetch data" request horizontally to the core **System**.
    3.  The **System** gathers the requested contextual information and sends a "provide data" response back to the **Chatbot**.
    4.  The **Chatbot** processes this information and delivers the final "Response" back to the **User**.

## 🔹 PART 7: CONCLUSION AND SCOPE OF FUTURE WORK

### 1. Conclusion
The **Smart Expense Tracking System (ExpenseBuddy)** successfully addresses the common pain points of personal financial management by replacing outdated, manual tracking methods with a streamlined, intelligent digital solution. By integrating modern web technologies (React, Node.js) with powerful AI and Machine Learning capabilities (Python, OCR, NLP), the application removes the friction of daily data entry. 

Users can effortlessly log expenses through automated receipt scanning, rely on intelligent algorithms for category assignment, and receive real-time alerts when approaching their defined budget limits. The inclusion of an interactive analytics dashboard and an AI chatbot further empowers users to gain deep, conversational insights into their spending habits. Ultimately, the system provides a secure, easy-to-use, and highly automated environment that encourages better financial discipline and peace of mind.

### 2. Scope of Future Work
While the current system provides a robust core for financial tracking, the application can be significantly expanded to provide an even more automated and seamless user experience. The future scope of development includes:

*   **Dedicated Mobile Application:**
    *   Developing native mobile apps (iOS and Android) using frameworks like React Native or Flutter. This will allow users to scan receipts on-the-go directly from their phone camera and receive instant push notifications for budget alerts.
*   **Automated SMS Parsing:**
    *   Implementing a background feature (in the mobile app) that can automatically read and parse transaction SMS messages directly from the user's mobile device, capturing expenses the moment a bank SMS is received.
*   **Direct Bank Integrations (Bank API):**
    *   Integrating with secure third-party financial APIs. Similar to how platforms like Expensify operate, this will directly connect the application to users' bank accounts and credit/debit cards to import and synchronize transactions automatically without any user intervention.
*   **UPI Aggregator Support:**
    *   Integrating with popular UPI aggregators to automatically capture app-based payments and digital wallet transactions, ensuring that every micro-transaction made via smartphone is securely fetched and categorized in real-time.
*   **Enhanced AI Financial Advisor:**
    *   Evolving the current AI chatbot into a proactive financial advisor that not only answers questions but automatically analyzes spending trends to offer personalized, actionable advice on how to save more effectively.

## 🔹 PART 8: BIBLIOGRAPHY AND REFERENCES

### 1. Technology Documentation & Manuals
*   **React Documentation:** Meta Open Source. (n.d.). *React – A JavaScript library for building user interfaces*. Retrieved from https://react.dev/
*   **Node.js Documentation:** OpenJS Foundation. (n.d.). *Node.js is a JavaScript runtime built on Chrome's V8 JavaScript engine*. Retrieved from https://nodejs.org/en/docs/
*   **Express.js Framework:** OpenJS Foundation. (n.d.). *Fast, unopinionated, minimalist web framework for Node.js*. Retrieved from https://expressjs.com/
*   **MongoDB Manual:** MongoDB, Inc. (n.d.). *MongoDB Documentation*. Retrieved from https://www.mongodb.com/docs/
*   **FastAPI Documentation:** Ramírez, S. (n.d.). *FastAPI web framework for building APIs with Python*. Retrieved from https://fastapi.tiangolo.com/

### 2. Machine Learning & APIs
*   **Tesseract OCR:** Google Open Source. (n.d.). *Tesseract Open Source OCR Engine*. Retrieved from https://github.com/tesseract-ocr/tesseract
*   **Pytesseract (Python Wrapper):** (n.d.). *Python-tesseract is an optical character recognition (OCR) tool for python*. Retrieved from https://pypi.org/project/pytesseract/
*   **Hugging Face Transformers / NLP:** Hugging Face. (n.d.). *State-of-the-Art Machine Learning for PyTorch, TensorFlow, and JAX*. Retrieved from https://huggingface.co/docs/transformers/

### 3. General Research & Financial Management Literature
*   **Personal Finance Management:** Gitman, L. J., Joehnk, M. D., & Billingsley, R. (2014). *Personal Financial Planning*. Cengage Learning. (Reference for core personal budgeting and tracking concepts)
*   **Optical Character Recognition (OCR) Fundamentals:** Smith, R. (2007). *An Overview of the Tesseract OCR Engine*. In Proceedings of the Ninth International Conference on Document Analysis and Recognition (ICDAR 2007). IEEE.
*   **Expensify automated receipt processing:** Expensify, Inc. (n.d.). *How Expensify works*. Retrieved from https://www.expensify.com/ (Referenced as a baseline for automated expense reporting and potential API bank integrations framework)

### 4. Web Development & Security Guidelines
*   **OWASP Top 10:** The OWASP Foundation. (2021). *Top 10 Web Application Security Risks*. Retrieved from https://owasp.org/www-project-top-ten/ (Reference for secure user authentication and data protection)
*   **JWT (JSON Web Tokens):** Auth0. (n.d.). *JSON Web Token Introduction*. Retrieved from https://jwt.io/introduction/
