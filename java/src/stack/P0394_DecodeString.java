package stack;

import java.util.ArrayDeque;
import java.util.Deque;

/**
 * 394. Decode String (Medium)
 * https://leetcode.com/problems/decode-string/
 *
 * Given an encoded string, return its decoded string. The rule is k[encoded_string]: the
 * encoded_string inside the brackets is repeated exactly k times (k is a positive integer).
 * The input is always valid; digits only appear as repeat counts.
 *
 * Example 1: "3[a]2[bc]"     -> "aaabcbc"
 * Example 2: "3[a2[c]]"      -> "accaccacc"
 * Example 3: "2[abc]3[cd]ef" -> "abcabccdcdcdef"
 *
 * Constraints: 1 <= s.length <= 30, 1 <= k <= 300
 *
 * Pattern: stack for nesting. On '[' save (what you built so far, k); on ']' pop and expand.
 */
public class P0394_DecodeString {

    /** 1. Recursion: decode from index i until the matching ']'. Time O(output), Space O(depth). */
    private static int pos;

    public static String recursive(String s) {
        pos = 0;
        return decode(s);
    }

    private static String decode(String s) {
        StringBuilder sb = new StringBuilder();
        int k = 0;
        while (pos < s.length()) {
            char c = s.charAt(pos++);
            if (Character.isDigit(c)) {
                k = k * 10 + (c - '0');
            } else if (c == '[') {
                String inner = decode(s);           // returns at the matching ']'
                for (int r = 0; r < k; r++) sb.append(inner);
                k = 0;
            } else if (c == ']') {
                return sb.toString();
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    /** 2. Iterative with two stacks (counts and partial strings). Time O(output), Space O(output). */
    public static String decodeString(String s) {
        Deque<Integer> counts = new ArrayDeque<>();
        Deque<StringBuilder> parts = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                k = k * 10 + (c - '0');            // counts can have several digits: "12[a]"
            } else if (c == '[') {
                counts.push(k);
                parts.push(cur);                   // save the prefix built so far
                cur = new StringBuilder();
                k = 0;
            } else if (c == ']') {
                int times = counts.pop();
                StringBuilder prev = parts.pop();
                for (int r = 0; r < times; r++) prev.append(cur);
                cur = prev;
            } else {
                cur.append(c);
            }
        }
        return cur.toString();
    }

    public static void main(String[] args) {
        String[] in = {"3[a]2[bc]", "3[a2[c]]", "2[abc]3[cd]ef", "abc", "10[a]"};
        String[] want = {"aaabcbc", "accaccacc", "abcabccdcdcdef", "abc", "aaaaaaaaaa"};
        for (int i = 0; i < in.length; i++) {
            if (!recursive(in[i]).equals(want[i])) throw new AssertionError("recursive " + in[i]);
            if (!decodeString(in[i]).equals(want[i])) throw new AssertionError("stack " + in[i]);
        }
        System.out.println("P0394_DecodeString: all tests passed");
    }
}
