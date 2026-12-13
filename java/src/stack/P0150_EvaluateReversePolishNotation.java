package stack;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.List;

/**
 * 150. Evaluate Reverse Polish Notation (Medium)
 * https://leetcode.com/problems/evaluate-reverse-polish-notation/
 *
 * You are given an array of string tokens representing an arithmetic expression in Reverse Polish
 * Notation. Evaluate it and return the integer result. Operators are + - * /. Division truncates
 * toward zero. The input is always valid and there is no division by zero.
 *
 * Example 1: ["2","1","+","3","*"]  -> 9    ((2 + 1) * 3)
 * Example 2: ["4","13","5","/","+"] -> 6    (4 + (13 / 5))
 * Example 3: ["10","6","9","3","+","-11","*","/","*","17","+","5","+"] -> 22
 *
 * Constraints: 1 <= tokens.length <= 10^4
 *
 * Pattern: stack of operands. An operator pops the two most recent operands and pushes the result.
 */
public class P0150_EvaluateReversePolishNotation {

    private static boolean isOp(String t) {
        return t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/");
    }

    private static int apply(String op, int a, int b) {
        switch (op) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            default:  return a / b; // Java int division truncates toward zero
        }
    }

    /** 1. Brute force: find the first operator, collapse it with the two tokens before it, repeat. Time O(n^2). */
    public static int bruteForce(String[] tokens) {
        List<String> list = new ArrayList<>(Arrays.asList(tokens));
        while (list.size() > 1) {
            int i = 0;
            while (!isOp(list.get(i))) i++;
            int a = Integer.parseInt(list.get(i - 2)), b = Integer.parseInt(list.get(i - 1));
            int r = apply(list.get(i), a, b);
            list.subList(i - 2, i + 1).clear();
            list.add(i - 2, String.valueOf(r));
        }
        return Integer.parseInt(list.get(0));
    }

    /** 2. Optimal: one pass with a stack. Time O(n), Space O(n). */
    public static int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String t : tokens) {
            if (isOp(t)) {
                int b = stack.pop();   // right operand is on top
                int a = stack.pop();
                stack.push(apply(t, a, b));
            } else {
                stack.push(Integer.parseInt(t));
            }
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        String[][] in = {
            {"2", "1", "+", "3", "*"},
            {"4", "13", "5", "/", "+"},
            {"10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"},
            {"7"},
            {"3", "-4", "-"}
        };
        int[] want = {9, 6, 22, 7, 7};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (evalRPN(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0150_EvaluateReversePolishNotation: all tests passed");
    }
}
