package stack;

import java.util.ArrayDeque;
import java.util.Deque;

/**
 * 20. Valid Parentheses (Easy)
 * https://leetcode.com/problems/valid-parentheses/
 *
 * Given a string s containing just '(', ')', '{', '}', '[' and ']', decide if it is valid:
 * open brackets must be closed by the same type, in the correct order, and every close
 * bracket has a matching open bracket.
 *
 * Example 1: s = "()"     -> true
 * Example 2: s = "()[]{}" -> true
 * Example 3: s = "(]"     -> false
 * Example 4: s = "([])"   -> true
 *
 * Constraints: 1 <= s.length <= 10^4
 *
 * Pattern: stack for nesting. The most recent unmatched open bracket must close first (LIFO).
 */
public class P0020_ValidParentheses {

    /** 1. Brute force: repeatedly delete "()", "[]", "{}" until nothing changes. Time O(n^2), Space O(n). */
    public static boolean bruteForce(String s) {
        String prev = null;
        while (!s.equals(prev)) {
            prev = s;
            s = s.replace("()", "").replace("[]", "").replace("{}", "");
        }
        return s.isEmpty();
    }

    /** 2. Optimal: push open brackets; on a close bracket the top must be its partner. Time O(n), Space O(n). */
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        String[] in = {"()", "()[]{}", "(]", "([])", "([)]", "(", ")", "{[]}"};
        boolean[] want = {true, true, false, true, false, false, false, true};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + in[i]);
            if (isValid(in[i]) != want[i]) throw new AssertionError("optimal " + in[i]);
        }
        System.out.println("P0020_ValidParentheses: all tests passed");
    }
}
