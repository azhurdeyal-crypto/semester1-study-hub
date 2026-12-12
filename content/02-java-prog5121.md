# PROG5121 Programming 1A (Java)

PROG5121 is marked on a three-part project, not a written exam: Part 1 25%, Part 2 30%, ICE tasks 10% and the final POE 35% (2024 split). Type every example yourself in NetBeans, commit it, and be able to explain each line out loud.

## Lesson 1: setup and your first program (12–13 Dec)

By the end of this lesson you'll have the same toolchain PROG5121 uses (JDK, NetBeans, Maven, Git and GitHub) and a first program committed to GitHub.

### 1.1 How Java runs

1. You write **source code** in a `.java` file.
2. The compiler `javac` turns it into **bytecode** in a `.class` file.
3. The **JVM** (Java Virtual Machine) runs the bytecode on any operating system. This is why Java is called platform-independent.

The **JDK** (Java Development Kit) contains the compiler and tools; the **JRE** (runtime) contains the JVM. You install the JDK, which includes everything.

### 1.2 Install the tools

1. **JDK 21:** download Eclipse Temurin 21 (LTS) from adoptium.net. In a terminal, `java -version` and `javac -version` should both print 21.
2. **NetBeans:** download Apache NetBeans from netbeans.apache.org and install it. It finds the JDK on its own.
3. **Git:** install from git-scm.com, then set your identity once:

```bash
git config --global user.name "Azariah Surname"
git config --global user.email "you@example.com"
```

4. **GitHub:** create a free account and a private repository called `semester1-java`.

### 1.3 Create a Maven project in NetBeans

PROG5121 projects are usually Maven projects, because Maven downloads JUnit for testing.

1. File → New Project → Java with Maven → Java Application.
2. Project name `HelloWorld`, group ID `com.azariah`, package `com.azariah.helloworld`.
3. NetBeans creates this structure:

```text
HelloWorld/
├── pom.xml                      ← Maven settings and dependencies
└── src/
    ├── main/java/com/azariah/helloworld/HelloWorld.java   ← your code
    └── test/java/                                        ← your JUnit tests (Lesson 6)
```

### 1.4 Your first program

```java
package com.azariah.helloworld;

/**
 * My first Java program.
 */
public class HelloWorld {

    public static void main(String[] args) {
        // Print a line of text to the console
        System.out.println("Hello, World!");
        System.out.println("My name is Azariah.");
    }
}
```

Run it with F6 (or the green Run button). Line by line:

| Code | Meaning |
| --- | --- |
| `package com.azariah.helloworld;` | The folder (namespace) this class lives in |
| `public class HelloWorld` | Declares a class. The file must be called `HelloWorld.java`, matching exactly |
| `public static void main(String[] args)` | The entry point: Java starts running here. `static` means it runs without creating an object; `void` means it returns nothing; `args` holds command-line arguments |
| `System.out.println(...)` | Prints text followed by a new line. `System.out.print` prints without the new line |
| `// ...` and `/** ... */` | Comments, ignored by the compiler. `/** */` is Javadoc, used to document classes and methods |
| `{ }` | Braces mark the start and end of a class or method body |
| `;` | Ends every statement |

### 1.5 Naming conventions (marked under "coding standards")

The 2022 POE rubric gave 10 marks for coding standards: variable names, comments, no redundant code. Follow Java conventions from day one.

| Kind | Convention | Example |
| --- | --- | --- |
| Class | PascalCase, a noun | `Login`, `MessageManager` |
| Method | camelCase, a verb | `checkUserName()`, `sendMessage()` |
| Variable | camelCase, meaningful | `userName`, `totalMessages` (not `x` or `a1`) |
| Constant | UPPER\_SNAKE\_CASE, `final` | `MAX_LENGTH = 250` |
| Package | lowercase | `com.azariah.quickchat` |

### 1.6 Reading error messages

Java is case-sensitive and strict. NetBeans underlines errors in red before you run.

| Mistake | Error you'll see |
| --- | --- |
| Missing `;` | `';' expected` |
| `system.out.println` (lowercase s) | `package system does not exist` |
| Class name doesn't match file name | `class X is public, should be declared in a file named X.java` |
| Missing closing `}` | `reached end of file while parsing` |
| Text without quotes | `cannot find symbol` |

### 1.7 Your first commit

In a terminal inside the project folder:

```bash
git init
git add .
git commit -m "Add HelloWorld program"
git branch -M main
git remote add origin https://github.com/<your-username>/semester1-java.git
git push -u origin main
```

NetBeans can also do this from Team → Git. Write a clear message for every commit: from 2026, each POE part needs at least six meaningful commits.

### Lesson 1 exercises

1. Change the program to print your name, student number placeholder, campus and course on four lines.
2. Print a box made of `*` characters, 5 wide and 3 high, using `println`.
3. Use `print` twice and `println` once to put three words on one line.
4. Break your program in each of the five ways in 1.6, read each error, then fix it.
5. Commit and push after each exercise with a descriptive message.

## Lesson 2: variables, types, operators and input (week 1)

This lesson covers storing values, calculating with them, and reading input from the user with `Scanner` (console) or `JOptionPane` (dialog boxes). Both input styles appeared in 2026 POE submissions.

### 2.1 Variables and data types

A **variable** is a named storage location with a fixed **type**. Declare it, then assign a value.

```java
int age;            // declaration
age = 19;           // assignment
double price = 49.99;   // declaration + initialisation
final int MAX_LENGTH = 250;  // constant: can't be changed later
```

**Primitive types** hold simple values:

| Type | Size | Holds | Example |
| --- | --- | --- | --- |
| `byte` | 8 bits | −128 to 127 | `byte b = 100;` |
| `short` | 16 bits | −32 768 to 32 767 | `short s = 2000;` |
| `int` | 32 bits | about ±2.1 billion | `int count = 42;` |
| `long` | 64 bits | very large whole numbers | `long id = 9876543210L;` |
| `float` | 32 bits | decimals, \~7 digits | `float f = 3.14f;` |
| `double` | 64 bits | decimals, \~15 digits (the default) | `double avg = 72.5;` |
| `char` | 16 bits | one Unicode character, in single quotes | `char grade = 'A';` |
| `boolean` | — | `true` or `false` | `boolean isValid = true;` |

`String` is not a primitive: it's a **class** (a reference type) holding text in double quotes, `String name = "Azariah";`. Note the sizes: a `byte` is 8 bits, so its range is −128 to 127 — the same two's complement range as in Maths LU4.

A 10-digit message ID like 9876543210 is too big for `int` (max 2 147 483 647), so it needs `long` or a `String`.

### 2.2 Arithmetic operators

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `+` | add | `7 + 2` | 9 |
| `-` | subtract | `7 - 2` | 5 |
| `*` | multiply | `7 * 2` | 14 |
| `/` | divide | `7 / 2` | **3** (integer division drops the decimal) |
| `/` | divide | `7.0 / 2` | 3.5 |
| `%` | remainder (modulus) | `7 % 2` | 1 |

Precedence follows BODMAS: `*`, `/`, `%` before `+`, `-`; use brackets to be clear. `%` is useful for even/odd (`n % 2 == 0`) and for cycling through values.

Shortcuts: `count++` adds 1; `count--` subtracts 1; `total += price` means `total = total + price`.

### 2.3 Type conversion

- **Widening** happens automatically: `double d = 5;` stores 5.0.
- **Narrowing** needs a cast and truncates: `int whole = (int) 3.9;` stores 3.
- **Text to number:** `int n = Integer.parseInt("42");`, `double d = Double.parseDouble("3.5");`. A non-number throws a `NumberFormatException`.
- **Number to text:** `String s = String.valueOf(42);` or `"" + 42`.

**Concatenation trap:** `"Total: " + 5 + 3` gives `Total: 53`, because Java joins left to right once a String is involved. Write `"Total: " + (5 + 3)` for `Total: 8`.

### 2.4 Comparison and logical operators

| Operator | Meaning |
| --- | --- |
| `==` `!=` | equal, not equal (for primitives) |
| `<` `>` `<=` `>=` | comparisons |
| `&&` | AND: both must be true |
| `\|\|` | OR: at least one true |
| `!` | NOT |

`&&` and `||` **short-circuit**: in `a && b`, if `a` is false, `b` isn't evaluated.

**Never compare Strings with `==`.** `==` checks whether two references point to the same object, not whether the text matches. Use `name.equals("admin")`, or `equalsIgnoreCase` to ignore case.

### 2.5 Console input with Scanner

```java
import java.util.Scanner;

public class MarkCalculator {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        System.out.print("Enter your name: ");
        String name = input.nextLine();

        System.out.print("Enter test mark (out of 50): ");
        int test = input.nextInt();

        System.out.print("Enter assignment mark (out of 100): ");
        int assignment = input.nextInt();

        // Weighted: test 40%, assignment 60%
        double finalMark = (test / 50.0) * 40 + (assignment / 100.0) * 60;

        System.out.printf("%s, your final mark is %.1f%%%n", name, finalMark);
        input.close();
    }
}
```

| Method | Reads |
| --- | --- |
| `nextLine()` | a whole line of text, including spaces |
| `next()` | one word |
| `nextInt()` / `nextDouble()` | a number |

**The nextInt pitfall:** `nextInt()` leaves the Enter key in the buffer, so a `nextLine()` straight after it returns an empty string. Fix it by calling `input.nextLine();` once after `nextInt()`, or read everything with `nextLine()` and convert with `Integer.parseInt`.

Note `test / 50.0`: dividing by `50` (an int) would do integer division and give 0 for any mark below 50.

### 2.6 Dialog input with JOptionPane

```java
import javax.swing.JOptionPane;

public class Greeting {
    public static void main(String[] args) {
        String name = JOptionPane.showInputDialog("Enter your name:");
        String ageText = JOptionPane.showInputDialog("Enter your age:");
        int age = Integer.parseInt(ageText);

        JOptionPane.showMessageDialog(null,
            "Welcome " + name + ", you will be " + (age + 1) + " next year.");
    }
}
```

`showInputDialog` always returns a `String` (or `null` if the user presses Cancel), so convert numbers yourself. `showMessageDialog(null, text)` shows a message.

### 2.7 Formatting output and the Math class

- `System.out.printf("%.2f%n", 3.14159);` prints `3.14`. `%d` is an integer, `%s` a String, `%n` a new line, `%%` a percent sign.
- `String.format("%.2f", value)` builds the same text as a String.
- `Math.pow(2, 10)` = 1024.0; `Math.sqrt(49)` = 7.0; `Math.max(a, b)`; `Math.abs(-5)` = 5; `Math.round(2.6)` = 3.

### Lesson 2 exercises

1. Read a temperature in Celsius and print it in Fahrenheit (F = C × 9/5 + 32), to one decimal place.
2. Read a number of seconds and print it as hours, minutes and seconds (use `/` and `%`).
3. Predict, then run: `System.out.println(10 / 4);`, `System.out.println(10 / 4.0);`, `System.out.println(10 % 4);`, `System.out.println("Sum: " + 2 + 3);`.
4. Using JOptionPane, ask for the price of an item and a quantity, then show the total including 15% VAT.
5. Read two Strings and print whether they're equal using `.equals()`, then try `==` with Strings typed at runtime and explain the difference.

**Solutions**

```java
// 1
Scanner in = new Scanner(System.in);
System.out.print("Celsius: ");
double c = in.nextDouble();
double f = c * 9 / 5 + 32;
System.out.printf("%.1f C = %.1f F%n", c, f);

// 2
System.out.print("Seconds: ");
int total = in.nextInt();
int hours = total / 3600;
int minutes = (total % 3600) / 60;
int seconds = total % 60;
System.out.println(hours + "h " + minutes + "m " + seconds + "s");

// 3 prints: 2, 2.5, 2, Sum: 23

// 4
double price = Double.parseDouble(JOptionPane.showInputDialog("Price:"));
int qty = Integer.parseInt(JOptionPane.showInputDialog("Quantity:"));
double totalIncl = price * qty * 1.15;
JOptionPane.showMessageDialog(null, String.format("Total incl. VAT: R%.2f", totalIncl));
```

For 5: `.equals()` returns true when the text matches. `==` on two Strings read at runtime usually returns false, because they are two different objects in memory even with the same text.

## Lesson 3: selection and loops (week 2)

Selection lets a program choose what to do; loops let it repeat. The POE's numbered menu that runs until the user quits is a loop wrapped around a selection, so this lesson ends by building one.

### 3.1 if, else if, else

```java
int mark = 68;

if (mark >= 75) {
    System.out.println("Distinction");
} else if (mark >= 50) {
    System.out.println("Pass");
} else if (mark >= 40) {
    System.out.println("Supplementary");
} else {
    System.out.println("Fail");
}
```

Conditions are checked top to bottom and only the first true branch runs, so order matters: put the strictest test first. Always use braces, even for one line; it prevents bugs when you add a second line later.

Combine conditions with `&&` and `||`:

```java
if (userName.contains("_") && userName.length() <= 5) {
    System.out.println("Username successfully captured.");
}
```

The **ternary operator** is a one-line if/else that produces a value: `String result = (mark >= 50) ? "Pass" : "Fail";`

### 3.2 switch

Use `switch` when one variable is compared with several fixed values, as in a menu.

```java
switch (choice) {
    case 1 -> System.out.println("Send messages");
    case 2 -> System.out.println("Coming Soon.");
    case 3 -> System.out.println("Goodbye");
    default -> System.out.println("Invalid option");
}
```

This arrow form (Java 14+) has no fall-through. The older form needs `break;` after each case, or execution falls into the next case:

```java
switch (choice) {
    case 1:
        System.out.println("Send messages");
        break;
    default:
        System.out.println("Invalid option");
}
```

Switch works on `int`, `char`, `String` and enums, but not on `double` or ranges.

### 3.3 The three loops

| Loop | Use when | Checks condition |
| --- | --- | --- |
| `for` | you know how many times (e.g. "enter 3 messages") | before each pass |
| `while` | you repeat until something happens | before each pass (may run 0 times) |
| `do-while` | it must run at least once (e.g. show the menu first) | after each pass |

```java
// for: count 1 to 5
for (int i = 1; i <= 5; i++) {
    System.out.println("Message " + i);
}

// while: halve until below 1
double value = 100;
while (value >= 1) {
    value = value / 2;
}

// do-while: ask at least once
int age;
do {
    System.out.print("Enter age (1-120): ");
    age = input.nextInt();
} while (age < 1 || age > 120);
```

- `break;` leaves the loop immediately.
- `continue;` skips to the next pass.
- A loop whose condition never becomes false runs forever. If NetBeans hangs, press the red Stop button.

### 3.4 Loop patterns you'll reuse

**Counter:** count how many items meet a condition.

```java
int passed = 0;
for (int i = 0; i < 5; i++) {
    int m = input.nextInt();
    if (m >= 50) {
        passed++;
    }
}
```

**Accumulator:** keep a running total, e.g. `totalHours += duration;` inside the loop. EasyKanban (2022) showed total hours after all tasks were entered.

**Maximum:** start with the first value, then compare each new one.

```java
int longest = 0;
for (int i = 0; i < count; i++) {
    String msg = input.nextLine();
    if (msg.length() > longest) {
        longest = msg.length();
    }
}
```

**Limited attempts:** a loop with two exit conditions.

```java
int attempts = 0;
boolean loggedIn = false;
while (attempts < 3 && !loggedIn) {
    String pw = JOptionPane.showInputDialog("Password:");
    loggedIn = pw != null && pw.equals("Ch&&sec@ke99!");
    attempts++;
}
```

### 3.5 Building the POE-style menu

This is the shape of QuickChat Part 2: a welcome message, a number of messages set once, then a menu that loops until Quit.

```java
import javax.swing.JOptionPane;

public class MenuDemo {
    public static void main(String[] args) {
        JOptionPane.showMessageDialog(null, "Welcome to QuickChat.");

        int maxMessages = Integer.parseInt(
            JOptionPane.showInputDialog("How many messages do you want to send?"));
        int sent = 0;
        boolean running = true;

        while (running) {
            String option = JOptionPane.showInputDialog(
                "Choose an option:\n1) Send Messages\n2) Show recently sent messages\n3) Quit");

            if (option == null) {          // user pressed Cancel
                break;
            }

            switch (option.trim()) {
                case "1" -> {
                    if (sent < maxMessages) {
                        sent++;
                        JOptionPane.showMessageDialog(null, "Message " + sent + " sent.");
                    } else {
                        JOptionPane.showMessageDialog(null, "You have reached your message limit.");
                    }
                }
                case "2" -> JOptionPane.showMessageDialog(null, "Coming Soon.");
                case "3" -> running = false;
                default -> JOptionPane.showMessageDialog(null, "Invalid option, try again.");
            }
        }
        JOptionPane.showMessageDialog(null, "Total messages sent: " + sent);
    }
}
```

Notice three details markers look for: handling Cancel (`null`), rejecting invalid input instead of crashing, and a clear exit path.

### Lesson 3 exercises

1. Read a mark (0–100) and print Distinction, Pass, Supplementary or Fail. Reject marks outside 0–100 with a do-while loop.
2. Print the 7 times table from 7 × 1 to 7 × 12 with a for loop.
3. FizzBuzz: print 1 to 30, but "Fizz" for multiples of 3, "Buzz" for multiples of 5 and "FizzBuzz" for both.
4. Ask for numbers until the user types 0, then print the count, sum, average and largest.
5. Build a menu calculator (1 Add, 2 Subtract, 3 Multiply, 4 Divide, 5 Quit) that loops until 5, and refuses division by zero.
6. Give the user three attempts to enter the correct PIN, then print "Account locked".

**Solutions (key parts)**

```java
// 3 FizzBuzz — test 15 first, or multiples of 15 print only "Fizz"
for (int i = 1; i <= 30; i++) {
    if (i % 15 == 0) {
        System.out.println("FizzBuzz");
    } else if (i % 3 == 0) {
        System.out.println("Fizz");
    } else if (i % 5 == 0) {
        System.out.println("Buzz");
    } else {
        System.out.println(i);
    }
}

// 4 Sentinel loop
int count = 0, sum = 0, max = Integer.MIN_VALUE;
int n = input.nextInt();
while (n != 0) {
    count++;
    sum += n;
    if (n > max) max = n;
    n = input.nextInt();
}
if (count > 0) {
    System.out.printf("Count %d, sum %d, average %.2f, max %d%n",
        count, sum, (double) sum / count, max);
}
```

In 4, the `(double)` cast prevents integer division, and the `count > 0` check prevents dividing by zero when the first number is 0.

## Lesson 4: methods and Strings (week 3)

Methods split a program into named, testable pieces. Every POE part is marked through JUnit tests that call your methods, so each rule in the brief should become one method that **returns** a value rather than printing it.

### 4.1 Writing a method

```java
/**
 * Returns true if the mark is a pass (50 or more).
 */
public static boolean isPass(int mark) {
    return mark >= 50;
}
```

| Part | Meaning |
| --- | --- |
| `public` | access modifier: callable from other classes (and from tests) |
| `static` | belongs to the class, not an object. Lesson 5 drops `static` once we use objects |
| `boolean` | the **return type**; `void` if it returns nothing |
| `isPass` | the method name: a verb in camelCase |
| `(int mark)` | the **parameter list**: inputs and their types |
| `return mark >= 50;` | sends a value back to the caller and ends the method |

Call it: `boolean ok = isPass(68);` or `if (isPass(m)) { ... }`. The value you pass (68) is an **argument**.

**Why return instead of print?** A test can check a returned value with `assertEquals`; it can't easily check text printed to the console. Keep input/output (Scanner, JOptionPane) in `main` or a menu method, and logic in methods that return.

### 4.2 More method features

- **Several parameters:** `public static double average(int a, int b, int c) { return (a + b + c) / 3.0; }`
- **Overloading:** two methods may share a name if their parameter lists differ, e.g. `average(int a, int b)` and `average(int a, int b, int c)`.
- **Scope:** a variable declared inside a method (or a loop) exists only there. Parameters are copies of the arguments for primitives, so changing them inside doesn't affect the caller.
- **Javadoc:** a `/** ... */` comment above each method, saying what it does, its parameters (`@param`) and its result (`@return`). It counts towards coding standards.

### 4.3 String methods

Strings are **immutable**: methods like `toUpperCase()` return a new String and leave the original unchanged. Write `s = s.toUpperCase();` to keep the result.

Characters are numbered from **index 0**. For `String s = "QuickChat";`:

| Method | Returns | Example result |
| --- | --- | --- |
| `s.length()` | number of characters | 9 |
| `s.charAt(0)` | the char at an index | 'Q' |
| `s.substring(0, 5)` | chars from index 0 up to (not including) 5 | "Quick" |
| `s.substring(5)` | from index 5 to the end | "Chat" |
| `s.indexOf("C")` | first index of the text, or −1 | 5 |
| `s.contains("Chat")` | true if the text appears | true |
| `s.equals("quickchat")` | exact match | false |
| `s.equalsIgnoreCase("quickchat")` | match ignoring case | true |
| `s.toUpperCase()` / `toLowerCase()` | case-changed copy | "QUICKCHAT" |
| `s.startsWith("Qu")` / `endsWith("at")` | prefix / suffix test | true / true |
| `"  hi  ".trim()` | copy without leading/trailing spaces | "hi" |
| `s.replace("Chat", "Mail")` | copy with text replaced | "QuickMail" |
| `s.isEmpty()` / `s.isBlank()` | length 0 / only whitespace | false / false |
| `"a b c".split(" ")` | array of pieces | \["a", "b", "c"\] |

The last character is always at `s.length() - 1`, and the last three characters are `s.substring(s.length() - 3)`. Asking for an index past the end throws `StringIndexOutOfBoundsException`.

### 4.4 Worked example: the EasyKanban Task ID

The 2022 brief built a Task ID from the first two letters of the task name, the task number, and the last three letters of the developer's name, in capitals, separated by colons: task "Login Feature", number 0, developer "Robyn Harrison" → `LO:0:SON`.

```java
/**
 * Builds a task ID such as LO:0:SON.
 * @param taskName  the task's name (at least 2 characters)
 * @param taskNumber the task's number, starting at 0
 * @param developer the developer's full name (at least 3 characters)
 * @return the task ID in upper case
 */
public static String createTaskID(String taskName, int taskNumber, String developer) {
    String firstTwo = taskName.substring(0, 2);
    String lastThree = developer.substring(developer.length() - 3);
    return (firstTwo + ":" + taskNumber + ":" + lastThree).toUpperCase();
}
```

### 4.5 Worked example: the QuickChat message hash

The 2026 brief built a hash from the first two digits of the message ID, the message number, and the first and last words of the message, in capitals. The expected test value is `00:0:HITONIGHT` for "Hi Mike, can you join us for dinner tonight?", so punctuation is stripped from the words.

```java
public static String createMessageHash(String messageID, int messageNumber, String message) {
    String[] words = message.trim().split("\\s+");   // split on one or more spaces
    String first = words[0].replaceAll("[^A-Za-z0-9]", "");
    String last = words[words.length - 1].replaceAll("[^A-Za-z0-9]", "");
    return (messageID.substring(0, 2) + ":" + messageNumber + ":" + first + last).toUpperCase();
}
```

`"\\s+"` and `"[^A-Za-z0-9]"` are regular expressions, covered in Lesson 5. The second one means "any character that is not a letter or digit", so `replaceAll` deletes them: "tonight?" becomes "tonight".

### 4.6 StringBuilder

Building a long String in a loop with `+` creates a new object every pass. `StringBuilder` is mutable and faster, and is the usual way to build a report:

```java
StringBuilder report = new StringBuilder();
for (int i = 0; i < 3; i++) {
    report.append("Message ").append(i + 1).append("\n");
}
String text = report.toString();
```

### Lesson 4 exercises

Write each as a `public static` method that returns its result, then call it from `main`.

1. `countVowels(String s)`: the number of a, e, i, o, u (either case).
2. `reverse(String s)`: the String backwards.
3. `isPalindrome(String s)`: true if it reads the same both ways, ignoring case and spaces ("Never odd or even").
4. `initials(String fullName)`: "Azariah James Naidoo" → "A.J.N."
5. `isValidEmail(String email)`: true if it contains exactly one @, has text before it, and has a . after it.
6. `createTaskID` from 4.4: test it with ("Add Task Feature", 1, "Mike Smith"), which should give `AD:1:ITH`.

**Solutions**

```java
public static int countVowels(String s) {
    int count = 0;
    for (int i = 0; i < s.length(); i++) {
        if ("aeiouAEIOU".indexOf(s.charAt(i)) != -1) {
            count++;
        }
    }
    return count;
}

public static String reverse(String s) {
    return new StringBuilder(s).reverse().toString();
}

public static boolean isPalindrome(String s) {
    String clean = s.replace(" ", "").toLowerCase();
    return clean.equals(reverse(clean));
}

public static String initials(String fullName) {
    StringBuilder sb = new StringBuilder();
    for (String part : fullName.trim().split("\\s+")) {
        sb.append(Character.toUpperCase(part.charAt(0))).append(".");
    }
    return sb.toString();
}

public static boolean isValidEmail(String email) {
    int at = email.indexOf("@");
    return at > 0
        && at == email.lastIndexOf("@")
        && email.indexOf(".", at) > at + 1;
}
```

## Lesson 5: classes, objects and regular expressions (week 4)

PROG5121's slide decks title Learning Units 1 and 2 "Introduction to Object-Oriented Programming", and the POE requires classes such as `Login` and `Message`. This lesson covers writing your own classes, then regular expressions for the validation rules in Part 1.

### 5.1 Classes and objects

A **class** is a blueprint; an **object** is one thing built from it. `Student` is a class; Azariah and Lindiwe are two `Student` objects, each with their own data.

| Term | Meaning |
| --- | --- |
| **Field** (attribute, instance variable) | data each object holds, e.g. `name` |
| **Constructor** | special method that sets up a new object; same name as the class, no return type |
| **Method** (behaviour) | what an object can do, e.g. `deposit()` |
| **Instance** | one object of a class |
| `new` | creates an object: `new Student("Azariah")` |
| `this` | refers to the current object; used to tell a field from a parameter with the same name |
| **Encapsulation** | fields are `private`; other classes use public **getters** and **setters** |

### 5.2 A complete class

```java
public class BankAccount {

    // Fields: private, so only this class can change them directly
    private String owner;
    private double balance;

    // Constructor
    public BankAccount(String owner, double openingBalance) {
        this.owner = owner;
        this.balance = openingBalance;
    }

    // Getter
    public double getBalance() {
        return balance;
    }

    public String getOwner() {
        return owner;
    }

    // Behaviour with validation
    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;              // refuse invalid withdrawals
        }
        balance -= amount;
        return true;
    }

    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    @Override
    public String toString() {
        return owner + ": R" + String.format("%.2f", balance);
    }
}
```

Using it from another class:

```java
BankAccount acc = new BankAccount("Azariah", 500);
acc.deposit(250);
boolean ok = acc.withdraw(1000);     // false: not enough money
System.out.println(acc);             // calls toString(): "Azariah: R750.00"
```

Encapsulation is why `balance` can't be set to −1000 from outside: every change goes through a method that checks it.

### 5.3 Instance versus static

- **Instance** members (no `static`) belong to each object: each `BankAccount` has its own `balance`. Call them on an object: `acc.getBalance()`.
- **Static** members belong to the class: one shared copy. `Math.sqrt()` and `main` are static. A static counter can count how many objects were created: `private static int totalAccounts = 0;` incremented in the constructor.
- A static method can't use instance fields directly, because it has no `this`.

In the POE, `Login` and `Message` are classes with instance methods and fields; `main` creates the objects and runs the menu.

### 5.4 Regular expressions

A **regular expression** (regex) is a pattern for matching text. `text.matches(regex)` returns true if the **whole** string fits the pattern.

| Pattern | Matches |
| --- | --- |
| `[abc]` | one of a, b or c |
| `[A-Z]` / `[a-z]` / `[0-9]` | one capital / lowercase letter / digit |
| `[^A-Za-z0-9]` | one character that is **not** a letter or digit (a special character) |
| `\d` | a digit (written `"\\d"` in a Java String) |
| `\s` | a whitespace character |
| `.` | any character |
| `x*` / `x+` / `x?` | x zero or more times / one or more / optional |
| `x{3}` / `x{2,5}` / `x{8,}` | exactly 3 / 2 to 5 / 8 or more |
| `^` and `$` | start and end of the string |
| `(?=.*[A-Z])` | lookahead: "somewhere ahead there is a capital", without consuming characters |

In a Java String, every regex backslash is doubled: the regex `\d` is written `"\\d"`, and `\+` (a literal plus) is `"\\+"`.

### 5.5 The three Part 1 validators

These follow the rules students reported from the brief: a username with an underscore and at most 5 characters; a password of at least 8 characters with a capital, a number and a special character; and a cell number with the international code. Always check your year's brief for the exact rules and messages.

```java
public boolean checkUserName(String userName) {
    return userName != null && userName.contains("_") && userName.length() <= 5;
}

public boolean checkPasswordComplexity(String password) {
    if (password == null) {
        return false;
    }
    return password.matches("^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$");
}

public boolean checkCellPhoneNumber(String cell) {
    // South African format: +27 followed by 9 digits, e.g. +27838968976
    return cell != null && cell.matches("^\\+27\\d{9}$");
}
```

The password regex reads: from the start, look ahead for a capital, look ahead for a digit, look ahead for a non-letter-non-digit, then require any 8 or more characters to the end.

The same password check without regex, which is easier to explain in your video:

```java
public boolean checkPasswordComplexity(String password) {
    if (password == null || password.length() < 8) {
        return false;
    }
    boolean hasUpper = false, hasDigit = false, hasSpecial = false;
    for (char c : password.toCharArray()) {
        if (Character.isUpperCase(c)) hasUpper = true;
        else if (Character.isDigit(c)) hasDigit = true;
        else if (!Character.isLetterOrDigit(c)) hasSpecial = true;
    }
    return hasUpper && hasDigit && hasSpecial;
}
```

If you use a regex from a website, reference it in your README; 2026 students credited GeeksforGeeks and Baeldung.

### Lesson 5 exercises

1. Write a `Book` class with private fields title, author and pages; a constructor; getters; and a `toString()`. Create three books in `main` and print the longest.
2. Add a static field to `BankAccount` counting how many accounts exist, plus a static getter.
3. Add a `transfer(BankAccount to, double amount)` method that only moves money if the withdrawal succeeds.
4. Write regex checks for: (a) a student number "ST" followed by 8 digits (b) a 4-digit postal code (c) a time in 24-hour "HH:MM" form.
5. Test `checkPasswordComplexity` by hand with: "Ch&&sec@ke99!" (valid), "password" (no capital, digit or special), "Passw0rd" (no special), "P@1" (too short).

**Solutions (key parts)**

```java
// 2
private static int totalAccounts = 0;
public BankAccount(String owner, double openingBalance) {
    this.owner = owner;
    this.balance = openingBalance;
    totalAccounts++;
}
public static int getTotalAccounts() { return totalAccounts; }

// 3
public boolean transfer(BankAccount to, double amount) {
    if (this.withdraw(amount)) {
        to.deposit(amount);
        return true;
    }
    return false;
}

// 4
boolean a = s.matches("^ST\\d{8}$");
boolean b = s.matches("^\\d{4}$");
boolean c = s.matches("^([01]\\d|2[0-3]):[0-5]\\d$");
```

For 5: only "Ch&&sec@ke99!" returns true.

## Lesson 6: JUnit tests, Git and GitHub Actions (week 5)

Every POE part is checked by unit tests that must pass in GitHub Actions, and you demonstrate both in your video. This lesson sets up all three so that Part 1 is just writing code.

### 6.1 Add JUnit 5 to your Maven project

In `pom.xml`, inside `<project>`, add the JUnit dependency and the Surefire plugin, which runs tests during `mvn test`:

```xml
<dependencies>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.10.2</version>
        <scope>test</scope>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-surefire-plugin</artifactId>
            <version>3.2.5</version>
        </plugin>
    </plugins>
</build>
```

In NetBeans, right-click a class → Tools → Create/Update Tests (Ctrl+Shift+U) generates a test class in `src/test/java` with the same package.

### 6.2 Anatomy of a test

```java
package com.azariah.quickchat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class LoginTest {

    private Login login;

    @BeforeEach
    public void setUp() {
        login = new Login();            // a fresh object before every test
    }

    @Test
    public void testUserNameCorrectlyFormatted() {
        // Arrange: test data from the brief
        String userName = "kyl_1";
        // Act
        boolean result = login.checkUserName(userName);
        // Assert
        assertTrue(result);
    }

    @Test
    public void testUserNameIncorrectlyFormatted() {
        assertFalse(login.checkUserName("kyle!!!!!!!"));
    }
}
```

| Assertion | Passes when |
| --- | --- |
| `assertEquals(expected, actual)` | the two values are equal; for Strings, the text must match **exactly**, including spaces and full stops |
| `assertTrue(condition)` / `assertFalse(condition)` | the condition is true / false |
| `assertNotNull(value)` | the value isn't null |
| `assertThrows(Exception.class, () -> code)` | the code throws that exception |

The order in `assertEquals` matters for the failure message: expected first, actual second.

**Arrange, act, assert:** set up the data, call the method, check the result. One test per behaviour, with a name that says what it checks.

Run one test file with Ctrl+F6, or all tests with Run → Test Project (Alt+F6). Green means pass; red shows expected versus actual. From a terminal: `mvn test`.

### 6.3 Test the messages, not only booleans

The brief gives exact messages, and students reported that tests compare them with `assertEquals`. If a method returns a message, test the whole string:

```java
@Test
public void testRegisterUserSuccess() {
    String result = login.registerUser("kyl_1", "Ch&&sec@ke99!", "+27838968976");
    assertEquals("Username successfully captured.", result.split("\n")[0]);
}
```

Copy messages from the brief's unit-test table character for character. When two tables in the brief disagree, 2026 students followed the unit-test table.

### 6.4 Git habits that get marks

| Command | What it does |
| --- | --- |
| `git status` | shows changed and untracked files |
| `git add .` | stages all changes |
| `git commit -m "Add password complexity check"` | saves a snapshot with a message |
| `git push` | uploads commits to GitHub |
| `git log --oneline` | lists your commits |
| `git checkout -b part2-messages` | creates and switches to a branch |
| `git merge part2-messages` | merges a branch into the current one |

- Commit after each working feature, not once at the end. 2026 students reported a minimum of six meaningful commits per part.
- Good messages say what changed: "Add checkCellPhoneNumber with +27 regex", not "update" or "final final".
- Add a `.gitignore` containing `target/` and `nbproject/private/` so build files aren't committed.
- Keep the repository **private** in the campus GitHub organisation, as the 2022 brief required. Public POE code invites plagiarism cases.

### 6.5 GitHub Actions: tests on every push

Create `.github/workflows/TestJava.yml` in the project root. (2026 students used this file name; your lecturer may supply one.)

```yaml
name: Java CI with Maven

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Run unit tests
        run: mvn -B test
```

Push it, then open the Actions tab on GitHub. A green tick means every test passed on GitHub's server; a red cross links to the failing test. Your video should show this run.

If your pom.xml isn't in the repository root (e.g. the project is in a subfolder), add `working-directory: YourProjectFolder` under the `run` step.

### 6.6 The walkthrough video

From 2026 evidence, each part needs an unlisted YouTube video in your own voice showing: the program running, an explanation of your logic, the unit tests passing in NetBeans, and the GitHub Actions run. Practise explaining each method in one or two sentences; if you can't explain a line, rewrite it until you can.

### Lesson 6 exercises

1. Add JUnit 5 to your Lesson 4 project and write tests for `countVowels`, `reverse`, `isPalindrome` and `createTaskID` (at least two tests each, one normal and one edge case such as an empty String).
2. Make one test fail on purpose by changing an expected value. Read the failure message, then fix it.
3. Add the workflow file, push, and confirm a green tick in the Actions tab. Then push a failing test and watch it turn red.
4. Create a branch, add a method with its test, commit three times, merge it into `main` and push.

**Sample solution for 1**

```java
@Test
public void testCreateTaskID() {
    assertEquals("AD:1:ITH", Kanban.createTaskID("Add Task Feature", 1, "Mike Smith"));
}

@Test
public void testIsPalindromeIgnoresCaseAndSpaces() {
    assertTrue(StringTools.isPalindrome("Never odd or even"));
}

@Test
public void testCountVowelsEmptyString() {
    assertEquals(0, StringTools.countVowels(""));
}
```

## Project Part 1: registration and login (week 5)

Part 1 has been the same registration-and-login task since at least 2022. Build it here to the rules students reported from the brief, so that in February you already have the skills to rebuild it to the real brief.

The messages below are as 2026 students reported them. Treat them as practice text: in the real POE, copy every message from your brief's unit-test table character for character.

### P1.1 The requirements

| Rule | Valid example | Invalid example | Success message | Failure message |
| --- | --- | --- | --- | --- |
| Username contains `_` and is at most 5 characters | `kyl_1` | `kyle!!!!!!!` | Username successfully captured. | Username is not correctly formatted; please ensure that your username contains an underscore and is no more than five characters in length. |
| Password is at least 8 characters with a capital, a number and a special character | `Ch&&sec@ke99!` | `password` | Password successfully captured. | Password is not correctly formatted; please ensure that the password contains at least eight characters, a capital letter, a number, and a special character. |
| Cell number has the international code | `+27838968976` | `08966553` | Cell phone number successfully added. | Cell phone number incorrectly formatted or does not contain international code. |
| Login matches the stored details | correct username and password | anything else | Welcome \<first name> \<last name>, it is great to see you again. | Username or password incorrect, please try again. |

Two rules from lecturer feedback in 2026: **don't allow login if registration failed**, and **don't hard-code test data in the app** (it belongs only in the tests).

### P1.2 Project setup

1. New Maven project `QuickChat`, package `com.azariah.quickchat`.
2. Add JUnit 5 to `pom.xml` (Lesson 6).
3. Add `.github/workflows/TestJava.yml` and `.gitignore`.
4. Commit: "Set up project with JUnit and GitHub Actions".

### P1.3 The Login class

```java
package com.azariah.quickchat;

/**
 * Handles user registration and login for QuickChat.
 */
public class Login {

    private String firstName;
    private String lastName;
    private String userName;
    private String password;
    private String cellNumber;
    private boolean registered = false;

    /** Username must contain an underscore and be no more than 5 characters. */
    public boolean checkUserName(String userName) {
        return userName != null && userName.contains("_") && userName.length() <= 5;
    }

    /** Password: 8+ characters, a capital letter, a number and a special character. */
    public boolean checkPasswordComplexity(String password) {
        return password != null
            && password.matches("^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$");
    }

    /** Cell number must start with the +27 international code, then 9 digits. */
    public boolean checkCellPhoneNumber(String cellNumber) {
        return cellNumber != null && cellNumber.matches("^\\+27\\d{9}$");
    }

    /**
     * Validates all details. Stores them only if every check passes.
     * @return one status message per check, separated by new lines
     */
    public String registerUser(String firstName, String lastName,
                               String userName, String password, String cellNumber) {
        StringBuilder result = new StringBuilder();
        boolean userOk = checkUserName(userName);
        boolean passOk = checkPasswordComplexity(password);
        boolean cellOk = checkCellPhoneNumber(cellNumber);

        result.append(userOk
            ? "Username successfully captured."
            : "Username is not correctly formatted; please ensure that your username "
              + "contains an underscore and is no more than five characters in length.");
        result.append("\n");
        result.append(passOk
            ? "Password successfully captured."
            : "Password is not correctly formatted; please ensure that the password "
              + "contains at least eight characters, a capital letter, a number, "
              + "and a special character.");
        result.append("\n");
        result.append(cellOk
            ? "Cell phone number successfully added."
            : "Cell phone number incorrectly formatted or does not contain international code.");

        if (userOk && passOk && cellOk) {
            this.firstName = firstName;
            this.lastName = lastName;
            this.userName = userName;
            this.password = password;
            this.cellNumber = cellNumber;
            this.registered = true;
        }
        return result.toString();
    }

    /** True only if a user registered successfully and both details match. */
    public boolean loginUser(String enteredUserName, String enteredPassword) {
        return registered
            && userName.equals(enteredUserName)
            && password.equals(enteredPassword);
    }

    /** Message shown after a login attempt. */
    public String returnLoginStatus(boolean loginSuccessful) {
        if (loginSuccessful) {
            return "Welcome " + firstName + " " + lastName + ", it is great to see you again.";
        }
        return "Username or password incorrect, please try again.";
    }

    public boolean isRegistered() {
        return registered;
    }
}
```

Design choices worth explaining in your video:

- Each rule is its own method, so each can be tested alone.
- `registerUser` reports every problem at once instead of stopping at the first.
- Details are stored only when all three checks pass, and `loginUser` checks `registered` first, which fixes the 2026 lecturer-feedback issue.
- `userName.equals(...)` is safe because `userName` is never null once `registered` is true.

### P1.4 The main class

```java
package com.azariah.quickchat;

import javax.swing.JOptionPane;

public class QuickChat {

    public static void main(String[] args) {
        Login login = new Login();

        // Registration: repeat until all details are valid
        while (!login.isRegistered()) {
            String first = JOptionPane.showInputDialog("Enter your first name:");
            String last = JOptionPane.showInputDialog("Enter your last name:");
            String user = JOptionPane.showInputDialog("Create a username:");
            String pass = JOptionPane.showInputDialog("Create a password:");
            String cell = JOptionPane.showInputDialog("Enter your cell number (+27...):");
            if (first == null || last == null || user == null || pass == null || cell == null) {
                return;   // user cancelled
            }
            JOptionPane.showMessageDialog(null, login.registerUser(first, last, user, pass, cell));
        }

        // Login: up to 3 attempts
        boolean success = false;
        for (int attempt = 1; attempt <= 3 && !success; attempt++) {
            String user = JOptionPane.showInputDialog("Login — username:");
            String pass = JOptionPane.showInputDialog("Login — password:");
            success = login.loginUser(user, pass);
            JOptionPane.showMessageDialog(null, login.returnLoginStatus(success));
        }
    }
}
```

The 3-attempt limit is an extra; include it only if your brief allows it.

### P1.5 The tests

```java
package com.azariah.quickchat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class LoginTest {

    private Login login;

    @BeforeEach
    public void setUp() {
        login = new Login();
    }

    @Test
    public void userNameCorrectlyFormatted() {
        assertTrue(login.checkUserName("kyl_1"));
    }

    @Test
    public void userNameIncorrectlyFormatted() {
        assertFalse(login.checkUserName("kyle!!!!!!!"));
    }

    @Test
    public void passwordMeetsComplexity() {
        assertTrue(login.checkPasswordComplexity("Ch&&sec@ke99!"));
    }

    @Test
    public void passwordFailsComplexity() {
        assertFalse(login.checkPasswordComplexity("password"));
    }

    @Test
    public void cellNumberCorrectlyFormatted() {
        assertTrue(login.checkCellPhoneNumber("+27838968976"));
    }

    @Test
    public void cellNumberIncorrectlyFormatted() {
        assertFalse(login.checkCellPhoneNumber("08966553"));
    }

    @Test
    public void registerUserReportsSuccessMessages() {
        String result = login.registerUser("Kyle", "Smith", "kyl_1", "Ch&&sec@ke99!", "+27838968976");
        assertEquals("Username successfully captured.\n"
                   + "Password successfully captured.\n"
                   + "Cell phone number successfully added.", result);
    }

    @Test
    public void loginSucceedsWithCorrectDetails() {
        login.registerUser("Kyle", "Smith", "kyl_1", "Ch&&sec@ke99!", "+27838968976");
        assertTrue(login.loginUser("kyl_1", "Ch&&sec@ke99!"));
        assertEquals("Welcome Kyle Smith, it is great to see you again.",
                     login.returnLoginStatus(true));
    }

    @Test
    public void loginFailsWithWrongPassword() {
        login.registerUser("Kyle", "Smith", "kyl_1", "Ch&&sec@ke99!", "+27838968976");
        assertFalse(login.loginUser("kyl_1", "wrong"));
    }

    @Test
    public void loginFailsWhenRegistrationFailed() {
        login.registerUser("Kyle", "Smith", "kyle!!!!!!!", "password", "08966553");
        assertFalse(login.loginUser("kyle!!!!!!!", "password"));
    }
}
```

### P1.6 Commit plan (at least six)

1. Set up project with JUnit and GitHub Actions
2. Add Login class with checkUserName and tests
3. Add checkPasswordComplexity with regex and tests
4. Add checkCellPhoneNumber with tests
5. Add registerUser storing details only when valid
6. Add loginUser and returnLoginStatus with tests
7. Add JOptionPane registration and login flow in main
8. Add README with references

### P1.7 Self-marking checklist

- [ ] All tests pass locally and show a green tick in GitHub Actions
- [ ] No test data appears in `main`
- [ ] Login is impossible after a failed registration
- [ ] Every class and method has a Javadoc comment; names are meaningful
- [ ] Cancel in any dialog doesn't crash the program
- [ ] Six or more meaningful commits
- [ ] A README listing references (textbook, regex source, any AI help declared)
- [ ] A 3–5 minute narrated practice video: run it, explain each method, run the tests, show the Actions run

Time yourself: rebuilding Part 1 from a blank project in under 3 hours is the exam-ready target on the Start here tab.

## Lesson 7: arrays, ArrayLists and parallel arrays (week 6)

POE Part 3 has been built on parallel arrays in both known themes: EasyKanban used five arrays (developer, task name, ID, duration, status) and QuickChat used arrays of sent, stored and disregarded messages, hashes and IDs. The same five operations appear each time: display, longest, search, delete and report.

### 7.1 Arrays

An **array** holds a fixed number of values of one type, numbered from index 0.

```java
int[] marks = new int[5];                 // five ints, all 0 to start
String[] names = {"Ayanda", "Ben", "Chen"}; // declared and filled

marks[0] = 72;                            // first element
System.out.println(names.length);         // 3 (a field, no brackets)
System.out.println(names[names.length - 1]); // last element: "Chen"
```

- Default values: 0 for numbers, `false` for booleans, `null` for Strings and objects.
- The size can't change after creation.
- `names[3]` here throws `ArrayIndexOutOfBoundsException`, because valid indexes are 0 to 2.

Two ways to loop:

```java
for (int i = 0; i < names.length; i++) {   // when you need the index
    System.out.println(i + ": " + names[i]);
}
for (String n : names) {                    // for-each: just the values
    System.out.println(n);
}
```

### 7.2 Core array algorithms

```java
// Sum and average
int sum = 0;
for (int m : marks) sum += m;
double avg = (double) sum / marks.length;

// Maximum and where it is
int maxIndex = 0;
for (int i = 1; i < marks.length; i++) {
    if (marks[i] > marks[maxIndex]) maxIndex = i;
}

// Linear search: index of a value, or -1
int found = -1;
for (int i = 0; i < names.length; i++) {
    if (names[i].equalsIgnoreCase("ben")) {
        found = i;
        break;
    }
}
```

Tracking the **index** of the maximum (not just the value) is what lets you report the other details of the longest message or task.

**Bubble sort** (a Studocu practice task for this module) repeatedly swaps neighbours that are out of order:

```java
for (int pass = 0; pass < marks.length - 1; pass++) {
    for (int i = 0; i < marks.length - 1 - pass; i++) {
        if (marks[i] > marks[i + 1]) {
            int temp = marks[i];
            marks[i] = marks[i + 1];
            marks[i + 1] = temp;
        }
    }
}
```

In real code, `Arrays.sort(marks)` does it for you.

### 7.3 ArrayList: a resizable list

When you don't know how many items there will be, or need to delete, use `ArrayList`.

```java
import java.util.ArrayList;

ArrayList<String> messages = new ArrayList<>();
messages.add("Hi there");          // append
messages.add(0, "First!");         // insert at index 0
String m = messages.get(1);        // read: "Hi there"
messages.set(1, "Hello");          // replace
messages.remove(0);                // delete by index
messages.remove("Hello");          // delete by value (first match)
int n = messages.size();           // number of items (a method)
boolean has = messages.contains("Hi");
int pos = messages.indexOf("Hi");  // -1 if absent
```

ArrayLists hold objects only, so use wrapper types for numbers: `ArrayList<Integer>`, `ArrayList<Double>`. Java converts automatically (autoboxing).

|  | Array | ArrayList |
| --- | --- | --- |
| Size | fixed | grows and shrinks |
| Length | `arr.length` | `list.size()` |
| Read | `arr[i]` | `list.get(i)` |
| Write | `arr[i] = x` | `list.set(i, x)` |
| Delete | shift elements yourself | `list.remove(i)` |
| Types | primitives or objects | objects only |

**Removing inside a loop:** removing at index i shifts everything after it left, so a forward loop skips the next item. Loop backwards, or use `list.removeIf(s -> s.isEmpty());`.

### 7.4 Parallel arrays

In **parallel arrays**, the same index across several arrays describes one record. Index 2 in every list below is one task.

```java
ArrayList<String> developers = new ArrayList<>();
ArrayList<String> taskNames = new ArrayList<>();
ArrayList<String> taskIDs = new ArrayList<>();
ArrayList<Integer> durations = new ArrayList<>();
ArrayList<String> statuses = new ArrayList<>();

public void addTask(String dev, String name, String id, int hours, String status) {
    developers.add(dev);
    taskNames.add(name);
    taskIDs.add(id);
    durations.add(hours);
    statuses.add(status);
}
```

The golden rule: **every add and every delete must touch every list at the same index**, or the records slip out of line.

### 7.5 The five Part 3 operations

```java
/** 1. Display: every task with status "Done". */
public String displayDoneTasks() {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < taskNames.size(); i++) {
        if (statuses.get(i).equals("Done")) {
            sb.append(developers.get(i)).append(", ")
              .append(taskNames.get(i)).append(", ")
              .append(durations.get(i)).append(" hours\n");
        }
    }
    return sb.toString();
}

/** 2. Longest: the developer and duration of the longest task. */
public String longestTask() {
    if (durations.isEmpty()) return "No tasks captured.";
    int max = 0;
    for (int i = 1; i < durations.size(); i++) {
        if (durations.get(i) > durations.get(max)) max = i;
    }
    return developers.get(max) + ", " + durations.get(max);
}

/** 3. Search by name: one record, or a not-found message. */
public String searchTask(String name) {
    int i = taskNames.indexOf(name);
    if (i == -1) return "Task not found.";
    return taskNames.get(i) + ", " + developers.get(i) + ", " + statuses.get(i);
}

/** 3b. Search by developer: all their tasks. */
public String searchByDeveloper(String dev) {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < developers.size(); i++) {
        if (developers.get(i).equalsIgnoreCase(dev)) {
            sb.append(taskNames.get(i)).append(", ").append(statuses.get(i)).append("\n");
        }
    }
    return sb.length() == 0 ? "No tasks for " + dev + "." : sb.toString();
}

/** 4. Delete by name: remove the record from every list. */
public String deleteTask(String name) {
    int i = taskNames.indexOf(name);
    if (i == -1) return "Task not found.";
    developers.remove(i);
    taskNames.remove(i);
    taskIDs.remove(i);
    durations.remove(i);
    statuses.remove(i);
    return "Entry \"" + name + "\" successfully deleted.";
}

/** 5. Report: every record, every field. */
public String report() {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < taskNames.size(); i++) {
        sb.append("Task ID: ").append(taskIDs.get(i))
          .append(" | Name: ").append(taskNames.get(i))
          .append(" | Developer: ").append(developers.get(i))
          .append(" | Duration: ").append(durations.get(i))
          .append(" | Status: ").append(statuses.get(i)).append("\n");
    }
    return sb.toString();
}
```

Each method **returns** a String, so the menu can show it in a dialog and a test can check it with `assertEquals`.

### 7.6 Testing the operations

Tests load sample data, then check results. This practice data is in the style of the 2022 EasyKanban brief, which supplied four sample tasks:

```java
@BeforeEach
public void setUp() {
    tasks = new TaskManager();
    tasks.addTask("Mike Smith", "Create Login", "CR:0:ITH", 5, "To Do");
    tasks.addTask("Edward Harrison", "Create Add Features", "CR:1:SON", 8, "Doing");
    tasks.addTask("Samantha Paulson", "Create Reports", "CR:2:SON", 2, "Done");
    tasks.addTask("Glenda Oberholzer", "Add Arrays", "AD:3:ZER", 11, "To Do");
}

@Test
public void longestTaskIsGlenda() {
    assertEquals("Glenda Oberholzer, 11", tasks.longestTask());
}

@Test
public void deleteRemovesFromEveryList() {
    tasks.deleteTask("Create Reports");
    assertEquals("Task not found.", tasks.searchTask("Create Reports"));
}
```

### Lesson 7 exercises

1. Read 5 marks into an `int[]`, then print the average, highest, lowest and how many are 50 or more.
2. Write `reverseArray(int[] a)` that returns a new reversed array.
3. Using an `ArrayList<String>`, let the user add names until they type "done", then remove every name shorter than 3 characters and print the rest.
4. Build a contacts manager with parallel ArrayLists for name, cell number and email, with: add, search by name, delete by name, show the contact with the longest name, and a full report. Test each method with JUnit.
5. Sort an array of 6 numbers with bubble sort and print it after each pass.

**Solution for 2 and 3**

```java
public static int[] reverseArray(int[] a) {
    int[] r = new int[a.length];
    for (int i = 0; i < a.length; i++) {
        r[i] = a[a.length - 1 - i];
    }
    return r;
}

ArrayList<String> names = new ArrayList<>();
Scanner in = new Scanner(System.in);
String name = in.nextLine();
while (!name.equalsIgnoreCase("done")) {
    names.add(name);
    name = in.nextLine();
}
names.removeIf(n -> n.length() < 3);
System.out.println(names);
```

## Lesson 8: random numbers, exceptions, files and JSON (week 7)

QuickChat 2026 needed a random 10-digit message ID, a "store message" option that wrote to `messages.json`, and Part 3 read that file back at start-up. This lesson covers each of those, plus the exception handling that file work requires.

### 8.1 Random numbers

```java
import java.util.Random;

Random rand = new Random();
int dice = rand.nextInt(6) + 1;        // 1 to 6 (nextInt(6) gives 0 to 5)
int digit = rand.nextInt(10);          // 0 to 9
double d = Math.random();              // 0.0 up to (not including) 1.0
```

A 10-digit ID can start with 0 and is bigger than `int` allows, so build it as a String:

```java
public static String generateMessageID() {
    Random rand = new Random();
    StringBuilder id = new StringBuilder();
    for (int i = 0; i < 10; i++) {
        id.append(rand.nextInt(10));
    }
    return id.toString();
}

/** The brief's check: the ID is no more than ten characters. */
public static boolean checkMessageID(String id) {
    return id != null && id.length() <= 10;
}
```

Random values can't be tested with a fixed expected value. Test their **properties** instead: length is 10, every character is a digit.

### 8.2 Exceptions

An **exception** is an error at runtime. Uncaught, it crashes the program with a stack trace.

| Exception | Typical cause |
| --- | --- |
| `NumberFormatException` | `Integer.parseInt("abc")` |
| `ArrayIndexOutOfBoundsException` | index past the end of an array |
| `NullPointerException` | calling a method on `null`, e.g. Cancel in a dialog then `.length()` |
| `IOException` | a file can't be read or written |
| `InputMismatchException` | `nextInt()` when the user types text |

Catch an exception to recover:

```java
int count;
try {
    count = Integer.parseInt(JOptionPane.showInputDialog("How many messages?"));
} catch (NumberFormatException e) {
    JOptionPane.showMessageDialog(null, "Please enter a whole number.");
    count = 0;
} finally {
    // runs whether or not an exception happened (e.g. close resources)
}
```

- **Checked** exceptions (like `IOException`) must be caught or declared with `throws` on the method; the compiler insists.
- **Unchecked** exceptions (like `NumberFormatException`) don't have to be, but should be where users type input.
- You can throw your own: `throw new IllegalArgumentException("Message too long");`.

A custom exception is a class that extends `Exception`:

```java
public class MessageTooLongException extends Exception {
    public MessageTooLongException(int over) {
        super("Message exceeds 250 characters by " + over + ", please reduce size.");
    }
}
```

### 8.3 Writing and reading text files

```java
import java.io.IOException;
import java.nio.file.*;
import java.util.List;

public static void saveLines(List<String> lines) {
    try {
        Files.write(Path.of("messages.txt"), lines);   // creates or overwrites
    } catch (IOException e) {
        System.out.println("Could not save: " + e.getMessage());
    }
}

public static List<String> loadLines() {
    try {
        return Files.readAllLines(Path.of("messages.txt"));
    } catch (IOException e) {
        return new java.util.ArrayList<>();   // no file yet: start empty
    }
}
```

To **append** instead of overwrite: `Files.write(path, lines, StandardOpenOption.CREATE, StandardOpenOption.APPEND);`. The older `FileWriter`/`BufferedWriter` classes do the same job and appear in many tutorials; use **try-with-resources** so the file always closes:

```java
try (BufferedWriter w = new BufferedWriter(new FileWriter("log.txt", true))) {
    w.write("New entry");
    w.newLine();
} catch (IOException e) {
    e.printStackTrace();
}
```

### 8.4 JSON

**JSON** (JavaScript Object Notation) stores structured data as text. Objects use braces with "key": value pairs; arrays use square brackets.

```json
[
  {
    "messageID": "0012345678",
    "messageHash": "00:0:HITONIGHT",
    "recipient": "+27718693002",
    "message": "Hi Mike, can you join us for dinner tonight?"
  }
]
```

The simplest reliable way to read and write JSON is Google's **Gson** library, which 2026 students used and credited. Add it to `pom.xml`:

```xml
<dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
    <version>2.10.1</version>
</dependency>
```

Then save and load a list of `Message` objects:

```java
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;
import java.lang.reflect.Type;

public class MessageStore {
    private static final Path FILE = Path.of("messages.json");
    private final Gson gson = new GsonBuilder().setPrettyPrinting().create();

    public void save(List<Message> messages) throws IOException {
        Files.writeString(FILE, gson.toJson(messages));
    }

    public List<Message> load() throws IOException {
        if (!Files.exists(FILE)) {
            return new ArrayList<>();
        }
        Type listType = new TypeToken<ArrayList<Message>>() {}.getType();
        List<Message> list = gson.fromJson(Files.readString(FILE), listType);
        return list == null ? new ArrayList<>() : list;
    }
}
```

Gson matches JSON keys to field names, so the `Message` class needs fields called `messageID`, `messageHash`, `recipient` and `message`. If your brief bans libraries, you can write the JSON text yourself with a `StringBuilder`, escaping any `"` in the message as `\"`.

### Lesson 8 exercises

1. Write and test `generateMessageID()`: assert the result has length 10 and matches `"\\d{10}"`.
2. Wrap the "how many messages" input in a loop with try/catch that keeps asking until the user enters a positive whole number.
3. Write `checkMessageLength(String msg)` that returns "Message ready to send." if it is 250 characters or fewer, otherwise "Message exceeds 250 characters by X, please reduce size." Test both cases.
4. Save three `Message` objects to `messages.json` with Gson, close the program, then load and print them in a new run.
5. Make `load()` cope with a corrupt file: catch `com.google.gson.JsonSyntaxException` and return an empty list.

**Solution for 3**

```java
public static String checkMessageLength(String msg) {
    if (msg.length() <= 250) {
        return "Message ready to send.";
    }
    return "Message exceeds 250 characters by " + (msg.length() - 250) + ", please reduce size.";
}

@Test
public void messageTooLongReportsExcess() {
    String longMsg = "a".repeat(260);
    assertEquals("Message exceeds 250 characters by 10, please reduce size.",
                 Message.checkMessageLength(longMsg));
}
```

The wording here is practice text; use your brief's exact messages in the POE.

## Project Parts 2 and 3: the practice messaging app (weeks 7–8)

This practice project follows the structure students reported for QuickChat 2026. Part 2 adds sending messages to your Part 1 code; Part 3 stores them in arrays and adds a report menu. Build it yourself from the specification first, and look at the reference code only when you're stuck.

The 2027 brief may use a new theme (2022 was a task manager). The skills are the same: a menu loop, a class with validation methods, string building, arrays, search, delete, longest, report, a file, and tests.

### P2.1 Part 2 specification

1. Only a logged-in user can continue. Show "Welcome to QuickChat."
2. Ask once how many messages the user wants to send.
3. Loop a menu until Quit: 1) Send Messages, 2) Show recently sent messages (shows "Coming Soon."), 3) Quit.
4. For each message:
   - generate a random 10-digit **message ID**
   - ask for the **recipient** cell number (international code required)
   - ask for the **message** text, at most 250 characters
   - build the **message hash**: first two digits of the ID, a colon, the message number, a colon, then the first and last words in capitals (`00:0:HITONIGHT`)
   - offer three choices: **Send** ("Message successfully sent."), **Disregard** ("Press 0 to delete the message.") or **Store** (save to `messages.json` to send later)
   - show the message ID, hash, recipient and text
5. After the loop, show the total number of messages sent.

### P2.2 The Message class (reference)

```java
package com.azariah.quickchat;

import java.util.Random;

public class Message {

    private final String messageID;
    private final int messageNumber;
    private final String recipient;
    private final String message;
    private final String messageHash;

    private static int totalSent = 0;

    public Message(int messageNumber, String recipient, String message) {
        this(generateID(), messageNumber, recipient, message);
    }

    /** Constructor with a known ID, used by tests and when loading from JSON. */
    public Message(String messageID, int messageNumber, String recipient, String message) {
        this.messageID = messageID;
        this.messageNumber = messageNumber;
        this.recipient = recipient;
        this.message = message;
        this.messageHash = createMessageHash();
    }

    private static String generateID() {
        Random rand = new Random();
        StringBuilder id = new StringBuilder();
        for (int i = 0; i < 10; i++) {
            id.append(rand.nextInt(10));
        }
        return id.toString();
    }

    public boolean checkMessageID() {
        return messageID.length() <= 10;
    }

    public String checkRecipientCell() {
        if (recipient != null && recipient.matches("^\\+27\\d{9}$")) {
            return "Cell phone number successfully captured.";
        }
        return "Cell phone number is incorrectly formatted or does not contain an "
             + "international code. Please correct the number and try again.";
    }

    public String checkMessageLength() {
        if (message.length() <= 250) {
            return "Message ready to send.";
        }
        return "Message exceeds 250 characters by " + (message.length() - 250)
             + ", please reduce size.";
    }

    public final String createMessageHash() {
        String[] words = message.trim().split("\\s+");
        String first = words[0].replaceAll("[^A-Za-z0-9]", "");
        String last = words[words.length - 1].replaceAll("[^A-Za-z0-9]", "");
        return (messageID.substring(0, 2) + ":" + messageNumber + ":" + first + last)
               .toUpperCase();
    }

    /** @param choice 1 = send, 2 = disregard, 3 = store */
    public String sentMessage(int choice) {
        switch (choice) {
            case 1:
                totalSent++;
                return "Message successfully sent.";
            case 2:
                return "Press 0 to delete the message.";
            case 3:
                return "Message successfully stored.";
            default:
                return "Invalid option.";
        }
    }

    public String printMessage() {
        return "Message ID: " + messageID + "\nMessage Hash: " + messageHash
             + "\nRecipient: " + recipient + "\nMessage: " + message;
    }

    public static int returnTotalMessages() {
        return totalSent;
    }

    public String getMessageID() { return messageID; }
    public String getRecipient() { return recipient; }
    public String getMessage() { return message; }
    public String getMessageHash() { return messageHash; }
}
```

Why two constructors: the random one is for the app, and the fixed-ID one lets a test check the hash exactly. With ID `"0012345678"`, message number 0 and "Hi Mike, can you join us for dinner tonight?", `getMessageHash()` must return `00:0:HITONIGHT`.

### P3.1 Part 3 specification

1. Keep five lists: sent messages, disregarded messages, stored messages, message hashes and message IDs. Fill them from what the user does, not hard-coded values.
2. At start-up, read `messages.json` back into the stored-messages list.
3. Add a menu option that opens a second menu to:
   1. display the sender and recipient of all sent messages
   2. display the longest message
   3. search for a message ID and show its recipient and text
   4. search for all messages sent to a recipient
   5. delete a message using its hash
   6. display a full report: hash, recipient and message for every sent message

### P3.2 The MessageManager class (reference)

```java
package com.azariah.quickchat;

import java.util.ArrayList;
import java.util.List;

public class MessageManager {

    private final List<Message> sent = new ArrayList<>();
    private final List<Message> disregarded = new ArrayList<>();
    private final List<Message> stored = new ArrayList<>();
    private final List<String> hashes = new ArrayList<>();
    private final List<String> ids = new ArrayList<>();

    public void addSent(Message m) {
        sent.add(m);
        hashes.add(m.getMessageHash());
        ids.add(m.getMessageID());
    }

    public void addDisregarded(Message m) { disregarded.add(m); }
    public void addStored(Message m) { stored.add(m); }

    public String displaySenderAndRecipients(String sender) {
        StringBuilder sb = new StringBuilder();
        for (Message m : sent) {
            sb.append(sender).append(" -> ").append(m.getRecipient()).append("\n");
        }
        return sb.toString();
    }

    public String longestMessage() {
        Message longest = null;
        for (Message m : sent) {
            if (longest == null || m.getMessage().length() > longest.getMessage().length()) {
                longest = m;
            }
        }
        return longest == null ? "No messages." : longest.getMessage();
    }

    public String searchByID(String id) {
        for (Message m : sent) {
            if (m.getMessageID().equals(id)) {
                return m.getRecipient() + ": " + m.getMessage();
            }
        }
        return "Message ID not found.";
    }

    public List<String> searchByRecipient(String recipient) {
        List<String> results = new ArrayList<>();
        for (Message m : sent) {
            if (m.getRecipient().equals(recipient)) {
                results.add(m.getMessage());
            }
        }
        return results;
    }

    public String deleteByHash(String hash) {
        for (int i = 0; i < sent.size(); i++) {
            if (sent.get(i).getMessageHash().equals(hash)) {
                String text = sent.get(i).getMessage();
                sent.remove(i);
                hashes.remove(i);
                ids.remove(i);
                return "Message \"" + text + "\" successfully deleted.";
            }
        }
        return "Message hash not found.";
    }

    public String report() {
        StringBuilder sb = new StringBuilder();
        for (Message m : sent) {
            sb.append("Hash: ").append(m.getMessageHash())
              .append(" | Recipient: ").append(m.getRecipient())
              .append(" | Message: ").append(m.getMessage()).append("\n");
        }
        return sb.toString();
    }
}
```

This version stores `Message` objects, which keeps every record in step automatically. If your brief insists on separate arrays of Strings, use the parallel-array pattern from Lesson 7 and remember to delete from every list. Note that `deleteByHash` keeps `hashes` and `ids` in step with `sent` because all three were added together in `addSent`.

### P3.3 Tests to write

Load five sample messages in `@BeforeEach` (some sent, one stored, one disregarded), then test:

| Test | Checks |
| --- | --- |
| Hash is correct | the fixed-ID message gives `00:0:HITONIGHT` |
| Recipient valid / invalid | both `checkRecipientCell` messages, exactly |
| Length within / over limit | both `checkMessageLength` messages, including the "by X" count |
| ID check | `checkMessageID()` is true for a generated ID |
| Send / disregard / store | each `sentMessage` choice returns its message, and send increments the total |
| Sent list contents | the sent list holds the expected texts |
| Longest message | `longestMessage()` returns the longest sample |
| Search by ID | returns the right recipient and text, and the not-found message for an unknown ID |
| Search by recipient | returns every message for that number, in order |
| Delete by hash | returns the confirmation and the message is gone afterwards |
| Report | contains each hash and recipient |

The `static totalSent` counter carries over between tests. Add a static `reset()` method for tests to call in `@BeforeEach`, or count sent messages from the manager's list instead.

### P3.4 Final checklist

- [ ] Parts 1–3 run end to end from a fresh start, and again with an existing `messages.json`
- [ ] Every menu handles Cancel and invalid choices
- [ ] 20 or more tests, all green locally and in GitHub Actions
- [ ] Six or more meaningful commits per part, on `main` or merged branches
- [ ] README: how to run, features, references (Farrell, Gson, regex sources, declared AI help)
- [ ] A narrated 5–8 minute walkthrough you'd be happy to submit

If you can build all of this without the reference code by 5 February, PROG5121 will be revision for you.
