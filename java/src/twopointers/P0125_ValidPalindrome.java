package twopointers;

/**
 * 125. Valid Palindrome (Easy)
 * https://leetcode.com/problems/valid-palindrome/
 *
 * A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and
 * removing all non-alphanumeric characters, it reads the same forward and backward.
 * Alphanumeric characters include letters and numbers.
 * Given a string s, return true if it is a palindrome, or false otherwise.
 *
 * Example 1: s = "A man, a plan, a canal: Panama" -> true   ("amanaplanacanalpanama")
 * Example 2: s = "race a car"                     -> false  ("raceacar")
 * Example 3: s = " "                              -> true   (empty after cleaning)
 *
 * Constraints: 1 <= s.length <= 2 * 10^5, s consists only of printable ASCII characters.
 *
 * Pattern: two pointers from opposite ends, skipping characters that don't count.
 */
public class P0125_ValidPalindrome {

    /** 1. Brute force: build the cleaned string, reverse it, compare. Time O(n), Space O(n). */
    public static boolean bruteForce(String s) {
        StringBuilder clean = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) clean.append(Character.toLowerCase(c));
        }
        String forward = clean.toString();
        String backward = clean.reverse().toString();
        return forward.equals(backward);
    }

    /** 2. Clean first, then two pointers on the cleaned string. Time O(n), Space O(n). */
    public static boolean cleanThenTwoPointers(String s) {
        StringBuilder clean = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) clean.append(Character.toLowerCase(c));
        }
        int l = 0, r = clean.length() - 1;
        while (l < r) {
            if (clean.charAt(l++) != clean.charAt(r--)) return false;
        }
        return true;
    }

    /** 3. Optimal: two pointers on the original string, skipping junk in place. Time O(n), Space O(1). */
    public static boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) right--;
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) return false;
            left++;
            right--;
        }
        return true;
    }

    public static void main(String[] args) {
        String[] in = {"A man, a plan, a canal: Panama", "race a car", " ", "0P", "ab_a", "No lemon, no melon"};
        boolean[] want = {true, false, true, false, true, true};
        for (int i = 0; i < in.length; i++) {
            check(bruteForce(in[i]) == want[i], in[i]);
            check(cleanThenTwoPointers(in[i]) == want[i], in[i]);
            check(isPalindrome(in[i]) == want[i], in[i]);
        }
        System.out.println("P0125_ValidPalindrome: all tests passed");
    }

    private static void check(boolean ok, String msg) {
        if (!ok) throw new AssertionError("failed on: " + msg);
    }
}
