

const expenseName=document.querySelector("#expense-name");
const amount=document.querySelector("#amount");
const purpose=document.querySelector("#purpose");
const date=document.querySelector("#date");
const form=document.querySelector("form");
const submitBtn=form.querySelector("button[type='submit']")
const cancelbtn=document.querySelector("#cancel-edit");
const categoryFilter=document.querySelector("#category-filter");
const searchExpense=document.querySelector("#search-expense");
const sortExpense = document.querySelector("#sort-expense");
const expenseChart = document.querySelector("#expense-chart");
const highestCategoryElement=document.querySelector("#highest-category");
const highestAmountElement=document.querySelector("#highest-amount");


let editIndex=null;
let expenses = JSON.parse(localStorage.getItem("expenses"))|| [];

const transactionsList=document.querySelector("#transaction-list");

const totalTransaction=document.querySelector("#total-transactions");
const totalExpense=document.querySelector("#total-expenses");

form.addEventListener("submit",function(event){
    event.preventDefault();

    const validName=expenseName.value.trim();
    if(validName===""){
        alert("Enter Valid Expense Name");
        return;
    }

    const validNumber=Number(amount.value);
    if (!Number.isFinite(validNumber) || validNumber <= 0){
        alert("Enter the valid Number");
        return ;
    }

    const today=new Date();
    today.setHours(0,0,0,0);

    const selectedDate=new Date(date.value+"T00:00:00");

    if(Number.isNaN(selectedDate.getTime()) || selectedDate>today){
        alert("Enter Valid Date which is not in Future");
        return ;
    }

    
    const expense={
        date : date.value,
        category : purpose.value,
        amount : validNumber,
        name : validName
    };
    if (editIndex==null){
         expenses.push(expense);
    }else{
        expenses.splice(editIndex,1,expense);
       
    }
    saveExpenses();

    displayExpenses();

    updateSummary();

    resetEditingState();
});

function displayExpenses(){
    transactionsList.innerHTML="";
    const searchText = searchExpense.value.toLowerCase().trim();

    if(expenses.length===0){
        const empty=document.createElement("div");
        empty.textContent="No Expenses Yet";
        transactionsList.appendChild(empty);
        return ;
    }

   
    const filteredExpenses = expenses.filter(function(expense){

    const categoryMatch = categoryFilter.value === "all" 
        || expense.category === categoryFilter.value;

    const searchMatch = expense.name.toLowerCase()
        .includes(searchText);

    return categoryMatch && searchMatch;
    });

    if(sortExpense.value==="amount-asc"){
        filteredExpenses.sort(function(a,b){
            return a.amount-b.amount;
        });
    }else if(sortExpense.value==="amount-desc"){
       filteredExpenses.sort(function(a,b){
            return b.amount-a.amount;
        });
    }else if(sortExpense.value==="date-desc"){
        filteredExpenses.sort(function(a,b){
            return new Date(b.date)-new Date(a.date);
        });
    }else if(sortExpense.value==="date-asc"){
        filteredExpenses.sort(function(a,b){
            return new Date(a.date)-new Date(b.date);
        });
    }
   
   if(filteredExpenses.length===0){
    const noMatch=document.createElement("div");
    noMatch.textContent="No Matching Expenses";
    transactionsList.appendChild(noMatch);
    return ;

   }

    
   
    
    filteredExpenses.forEach(function(expense){
        const index=expenses.indexOf(expense);

        const item=document.createElement("div");
       
        item.classList.add("expense-item");
        transactionsList.appendChild(item);

        const details=document.createElement("div");
        details.classList.add("expense-details");
        item.appendChild(details);

        const nameElement=document.createElement("p");
        nameElement.classList.add("expense-name");
        nameElement.textContent=expense.name;
        details.appendChild(nameElement);

        const meta=document.createElement("div");
        meta.classList.add("expense-meta");
        details.appendChild(meta);

        const categoryBadge=document.createElement("span");
        categoryBadge.classList.add("category-badge", expense.category);
        categoryBadge.textContent=expense.category;
        meta.appendChild(categoryBadge);

        const dateElement=document.createElement("span");
        dateElement.classList.add("expense-date");
        dateElement.textContent=expense.date;
        meta.appendChild(dateElement);

        
        const actions=document.createElement("div");
        actions.classList.add("expense-actions");
        
        const amountElement=document.createElement("span");
        amountElement.classList.add("expense-amount");
        amountElement.textContent = `₹${expense.amount.toFixed(2)}`;
        actions.appendChild(amountElement);

        const editbtn=document.createElement("button");
        editbtn.classList.add("editbtn");
        editbtn.textContent="Edit";
        actions.appendChild(editbtn);

        const deletebtn=document.createElement("button");
        deletebtn.classList.add("deletebtn");
        deletebtn.textContent="Delete";
        actions.appendChild(deletebtn);

        item.appendChild(actions);

        deletebtn.type="button";

        deletebtn.addEventListener("click",function(){
          if(editIndex!==null){
            if(index<editIndex){
                editIndex-=1;
            }else if(index===editIndex){
               
                 resetEditingState();
            }
        }
            expenses.splice(index,1);
            saveExpenses();
            displayExpenses();

            updateSummary();
        });

        editbtn.type="button";

        editbtn.addEventListener("click",function(){
            editIndex=index;
            expenseName.value=expense.name;
            amount.value=expense.amount;
            purpose.value=expense.category;
            date.value=expense.date;
            submitBtn.textContent = "Update Expense";
            cancelbtn.style.display="inline-block";

        });

    });
};

function updateSummary(){

    totalTransaction.textContent=expenses.length;

    totalExpense.textContent=expenses.reduce(function(accumulator,currentValue){
        return accumulator+currentValue.amount;},0).toFixed(2);
        updateChart();

        displayCategoryBreakdown();

        displayHighestSpendingCategory();
    };

cancelbtn.addEventListener("click",function(){
    
     resetEditingState();
});
function saveExpenses(){
    localStorage.setItem("expenses",JSON.stringify(expenses));
};


function resetEditingState(){
    editIndex=null;
    form.reset();
    submitBtn.textContent="Add Expense";
    cancelbtn.style.display="none";
};
categoryFilter.addEventListener("change",function(){
    displayExpenses();
});

searchExpense.addEventListener("input",function(){
    displayExpenses();
});

sortExpense.addEventListener("change",function(){
    displayExpenses();
});

function calculateCategoryTotals(){
    const categoryTotals={
        food:0,
        travel:0,
        shopping:0,
        education:0,
        others:0
    };

    expenses.forEach(function(expense){
        categoryTotals[expense.category]+=expense.amount;
    });
    return categoryTotals;
};
function calculateCategoryPercentage(){
    const categoryTotals=calculateCategoryTotals();
    const categoryPercentage={};
    const totalExpenditure=Object.values(categoryTotals).reduce((acc,value)=>
    acc+value,0);
    const categories=Object.keys(categoryTotals);
    
        
    
    categories.forEach(function(category){
       
        const percentage=totalExpenditure === 0 ? 0 : categoryTotals[category]/totalExpenditure*100;

        categoryPercentage[category]=percentage;
    });
    return categoryPercentage;
};
function getHighestSpendingCategory(){
    const categoryTotals=calculateCategoryTotals();
    let highestCategory=null;
    let highestAmount=0;
    const totalEntries=Object.entries(categoryTotals);

    totalEntries.forEach(function(entry){
        const [category,amount]=entry;
        if(highestAmount<amount){
            highestAmount=amount;
            highestCategory=category;
        }
    });
    return {
        category: highestCategory,
        amount: highestAmount
    };
};


const chart = new Chart(expenseChart, {
    type: "doughnut",

    data: {
        labels: [
            "food",
            "travel",
            "shopping",
            "education",
            "others"
        ],

        datasets: [{
            data: [0, 0, 0, 0, 0],

            backgroundColor: [
                "#16a34a",
                "#2563eb",
                "#ea580c",
                "#7c3aed",
                "#94a3b8"
            ]
        }]
    },
    options: {
    plugins: {
        legend: {
            display: false
        }
    }
}
});

function updateChart(){
    const categoryTotals=calculateCategoryTotals();
    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);
    chart.data.labels=labels;
    chart.data.datasets[0].data=values;
    chart.update();
};

function displayHighestSpendingCategory(){

    const {category, amount} = getHighestSpendingCategory();

    if(category===null){
        highestCategoryElement.textContent="No expenses yet";
        highestAmountElement.textContent="₹0.00";
        return ;
    }
    highestCategoryElement.textContent=category;
    highestAmountElement.textContent=`₹${amount.toFixed(2)}`;

};



function displayCategoryBreakdown(){

    const totals = calculateCategoryTotals();
    const percentages = calculateCategoryPercentage();

    const breakdown = document.querySelector("#category-breakdown");
        
    breakdown.innerHTML = "";
    
    const categoryColors = {
        food: "#16a34a",
        travel: "#2563eb",
        shopping: "#ea580c",
        education: "#7c3aed",
        others: "#94a3b8"
    };

    const categories=Object.keys(totals);


    categories.forEach(function(category){
            const categoryRow=document.createElement("div");
            categoryRow.classList.add("category-row");
            breakdown.appendChild(categoryRow);

            const categoryInfo=document.createElement("div");
            categoryInfo.classList.add("category-info");
            categoryRow.appendChild(categoryInfo);
            
            const categoryName=document.createElement("span");
            categoryName.classList.add("category-name")
            categoryName.textContent=category;
            categoryInfo.appendChild(categoryName);

            const categoryPercentage=document.createElement("span");
            categoryPercentage.classList.add("category-percentage");
            categoryPercentage.textContent=`${percentages[category].toFixed(1)}%`;
            categoryInfo.appendChild(categoryPercentage);


            const progressBar=document.createElement("div");
            progressBar.classList.add("category-progress");
            categoryRow.appendChild(progressBar);

            const progressFill=document.createElement("div");
            progressFill.classList.add("category-progress-fill");
            progressFill.style.width=`${percentages[category]}%`;
            progressFill.style.backgroundColor = categoryColors[category];
            progressBar.appendChild(progressFill);

            const categoryAmount=document.createElement("span");
            categoryAmount.classList.add("category-amount");
            categoryAmount.textContent=`₹${totals[category].toFixed(2)}`;
            categoryRow.appendChild(categoryAmount);

    });

};

displayExpenses();
updateSummary();
