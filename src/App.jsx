import { useState, useEffect } from "react";
import {
  Authenticator,
  Button,
  Text,
  TextField,
  Heading,
  Flex,
  View,
  Grid,
  Divider,
} from "@aws-amplify/ui-react";
import { Amplify } from "aws-amplify";
import "@aws-amplify/ui-react/styles.css";
import { generateClient } from "aws-amplify/data";
import outputs from "../amplify_outputs.json";

Amplify.configure(outputs);

export default function App() {
  return (
    <Authenticator>
      {({ signOut }) => <ExpenseTracker signOut={signOut} />}
    </Authenticator>
  );
}

function ExpenseTracker({ signOut }) {
  const [expenses, setExpenses] = useState([]);
  
  const client = generateClient({
    authMode: "userPool",
  });

  useEffect(() => {
    const subscription = client.models.Todo.observeQuery().subscribe({
      next: (data) => setExpenses([...data.items]),
    });
    
    return () => subscription.unsubscribe();
  }, []);

  async function createExpense(event) {
    event.preventDefault();
    const form = new FormData(event.target);

    await client.models.Todo.create({
      name: form.get("name"),
      amount: parseFloat(form.get("amount")),
    });

    event.target.reset();
  }

  async function deleteExpense({ id }) {
    await client.models.Todo.delete({ id });
  }

  return (
    <Flex
      className="App"
      justifyContent="center"
      alignItems="center"
      direction="column"
      width="70%"
      margin="0 auto"
    >
      <Heading level={1}>Expense Tracker</Heading>
      <View as="form" margin="3rem 0" onSubmit={createExpense}>
        <Flex
          direction="column"
          justifyContent="center"
          gap="2rem"
          padding="2rem"
        >
          <TextField
            name="name"
            placeholder="Expense Name"
            label="Expense Name"
            labelHidden
            variation="quiet"
            required
          />
          <TextField
            name="amount"
            placeholder="Expense Amount"
            label="Expense Amount"
            type="number"
            step="0.01"
            labelHidden
            variation="quiet"
            required
          />

          <Button type="submit" variation="primary">
            Create Expense
          </Button>
        </Flex>
      </View>
      <Divider />
      <Heading level={2}>Expenses</Heading>
      <div className="expenses-grid">
        {expenses.map((expense) => (
          <div key={expense.id} className="expense-card">
            <Heading level="3">{expense.name}</Heading>
            <div className="expense-amount">${expense.amount}</div>
            <Button
              variation="destructive"
              onClick={() => deleteExpense(expense)}
            >
              Delete
            </Button>
          </div>
        ))}
      </div>
      <Button onClick={signOut}>Sign Out</Button>
    </Flex>
  );
}
